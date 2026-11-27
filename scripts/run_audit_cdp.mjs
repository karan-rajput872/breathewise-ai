import http from 'http';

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
  return new Promise((r) => setTimeout(r, ms));
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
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

async function audit() {
  const targets = await fetchJson(`http://127.0.0.1:${PORT}/json`);
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) {
    console.error('No page target found!');
    process.exit(1);
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  let idCounter = 1;
  const callbacks = new Map();
  const consoleLogs = [];
  const exceptions = [];

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && callbacks.has(data.id)) {
      const cb = callbacks.get(data.id);
      callbacks.delete(data.id);
      cb(data);
    }
    if (data.method === 'Console.messageAdded') {
      consoleLogs.push(data.params.message);
    }
    if (data.method === 'Runtime.exceptionThrown') {
      exceptions.push(data.params.exceptionDetails);
    }
  };

  await new Promise((r) => {
    ws.onopen = r;
  });

  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const id = idCounter++;
      callbacks.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Console.enable');

  const report = [];

  for (const route of ROUTES) {
    consoleLogs.length = 0;
    exceptions.length = 0;

    const url = `http://localhost:3000${route}`;
    await send('Page.navigate', { url });
    await sleep(2500);

    const evalResult = await send('Runtime.evaluate', {
      expression: `({
        title: document.title,
        h1: document.querySelector('h1')?.innerText || '',
        canvasCount: document.querySelectorAll('canvas').length,
        buttons: Array.from(document.querySelectorAll('button')).slice(0, 10).map(b => b.innerText.trim()).filter(Boolean),
        inputs: Array.from(document.querySelectorAll('input')).map(i => ({ type: i.type, value: i.value, checked: i.checked })),
        sliders: Array.from(document.querySelectorAll('input[type="range"]')).map(i => ({ min: i.min, max: i.max, value: i.value })),
        links: Array.from(document.querySelectorAll('a')).map(a => a.getAttribute('href')).filter(Boolean),
        headings: Array.from(document.querySelectorAll('h1, h2, h3')).map(h => h.innerText.trim()).filter(Boolean),
        bodyLength: document.body.innerText.length,
        hasErrorCard: document.body.innerText.toLowerCase().includes('error') && !document.body.innerText.toLowerCase().includes('zero-error')
      })`,
      returnByValue: true
    });

    const val = evalResult.result?.value || {};

    report.push({
      route,
      title: val.title,
      h1: val.h1,
      headings: val.headings,
      canvasCount: val.canvasCount,
      buttonSample: val.buttons,
      sliders: val.sliders,
      inputCount: val.inputs?.length || 0,
      bodyTextLength: val.bodyLength,
      consoleErrors: consoleLogs.filter((l) => l.level === 'error').map((l) => l.text),
      runtimeExceptions: exceptions.map((e) => e.exception?.description || e.text)
    });
  }

  ws.close();
  console.log(JSON.stringify(report, null, 2));
}

audit().catch(console.error);
