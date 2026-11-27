import { spawn } from 'child_process';
import http from 'http';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9222;
const ROUTES = [
  '/',
  '/explorer',
  '/planner',
  '/indoor',
  '/family',
  '/advisor',
  '/simulator',
  '/settings'
];

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function runAudit() {
  console.log('--- STARTING HEADLESS CHROME AUDIT ---');

  // Launch Chrome with remote debugging
  const chromeProc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--user-data-dir=C:\\Users\\KIIT\\AppData\\Local\\Temp\\chrome-audit-profile',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank'
  ]);

  chromeProc.on('error', (err) => {
    console.error('Failed to launch Chrome:', err);
    process.exit(1);
  });

  // Wait for Chrome to initialize port
  await sleep(2500);

  try {
    const targets = await fetchJson(`http://127.0.0.1:${PORT}/json`);
    const pageTarget = targets.find((t) => t.type === 'page');
    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error('No inspectable page found in Chrome');
    }

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let messageId = 1;
    const pendingCallbacks = new Map();
    const consoleLogs = [];
    const runtimeErrors = [];

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pendingCallbacks.has(msg.id)) {
        const { resolve } = pendingCallbacks.get(msg.id);
        pendingCallbacks.delete(msg.id);
        resolve(msg);
      }
      if (msg.method === 'Console.messageAdded') {
        consoleLogs.push(msg.params.message);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        runtimeErrors.push(msg.params.exceptionDetails);
      }
    };

    await new Promise((resolve) => {
      ws.onopen = resolve;
    });

    const sendCdp = (method, params = {}) => {
      return new Promise((resolve) => {
        const id = messageId++;
        pendingCallbacks.set(id, { resolve });
        ws.send(JSON.stringify({ id, method, params }));
      });
    };

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('Console.enable');

    const results = [];

    for (const route of ROUTES) {
      console.log(`Inspecting route: ${route}...`);
      consoleLogs.length = 0;
      runtimeErrors.length = 0;

      const url = `http://localhost:3000${route}`;
      await sendCdp('Page.navigate', { url });
      // Allow React hydration and client-side rendering
      await sleep(2000);

      const evalRes = await sendCdp('Runtime.evaluate', {
        expression: `({
          title: document.title,
          h1: document.querySelector('h1')?.innerText || '',
          buttonsCount: document.querySelectorAll('button').length,
          inputsCount: document.querySelectorAll('input').length,
          linksCount: document.querySelectorAll('a').length,
          hasCanvas: document.querySelectorAll('canvas').length > 0,
          bodyTextLength: document.body.innerText.length,
          scrollHeight: document.documentElement.scrollHeight,
          clientHeight: document.documentElement.clientHeight,
        })`,
        returnByValue: true
      });

      const pageState = evalRes.result?.value || {};

      results.push({
        route,
        url,
        title: pageState.title,
        h1: pageState.h1,
        buttonsCount: pageState.buttonsCount,
        inputsCount: pageState.inputsCount,
        hasCanvas: pageState.hasCanvas,
        bodyTextLength: pageState.bodyTextLength,
        scrollHeight: pageState.scrollHeight,
        consoleErrors: consoleLogs.filter(l => l.level === 'error').map(l => l.text),
        runtimeExceptions: runtimeErrors.map(e => e.exception?.description || e.text)
      });
    }

    ws.close();
    chromeProc.kill();

    console.log('\n--- AUDIT RESULTS SUMMARY ---');
    console.log(JSON.stringify(results, null, 2));

  } catch (err) {
    console.error('Audit execution error:', err);
    chromeProc.kill();
  }
}

runAudit();
