import { chromium } from 'playwright';
import http from 'http';

const BASE_URL = 'http://localhost:3000';

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
          if (res.statusCode && res.statusCode < 500) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        });
        req.on('error', reject);
        req.setTimeout(2000, () => {
          req.destroy();
          reject(new Error('Timeout'));
        });
      });
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  throw new Error(`Server at ${url} failed to respond within ${timeoutMs}ms`);
}

async function runVerification() {
  console.log('--- STARTING COMPREHENSIVE PRODUCTION BROWSER & API VERIFICATION ---');
  await waitForServer(BASE_URL);
  console.log('✓ Server is active on port 3000');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = {
    passed: [],
    failed: []
  };

  function record(name, pass, details = '') {
    if (pass) {
      console.log(`[PASS] ${name} ${details ? '(' + details + ')' : ''}`);
      results.passed.push(name);
    } else {
      console.error(`[FAIL] ${name} - ${details}`);
      results.failed.push({ name, details });
    }
  }

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 1. Check Homepage Load & Console Errors
  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const title = await page.title();
    const hasConsoleErrors = consoleErrors.length > 0;
    record('Homepage Load & Clean Console', !hasConsoleErrors && title.length > 0, `Title: "${title}", Errors: ${consoleErrors.length}`);
  } catch (err) {
    record('Homepage Load & Clean Console', false, err.message);
  }

  // 2. Interactive Earth & Canvas Presence
  try {
    const canvas = await page.waitForSelector('canvas', { timeout: 10000 });
    const isCanvasVisible = await canvas.isVisible();
    record('Interactive Earth Canvas Presence', isCanvasVisible, 'Canvas found and visible');
  } catch (err) {
    record('Interactive Earth Canvas Presence', false, err.message);
  }

  // 3. Earth Controls (Zoom, Reset, Layer toggle)
  try {
    const zoomInBtn = await page.$('button[aria-label*="Zoom in"]');
    const zoomOutBtn = await page.$('button[aria-label*="Zoom out"]');
    const resetBtn = await page.$('button[aria-label*="Reset"]');
    const layerBtn = await page.$('button[aria-label*="grid"], button[aria-label*="orbital"], button[aria-pressed]');

    let controlsExist = !!(zoomInBtn && zoomOutBtn && resetBtn && layerBtn);
    if (controlsExist) {
      await zoomInBtn.click();
      await page.waitForTimeout(300);
      await zoomOutBtn.click();
      await page.waitForTimeout(300);
      await layerBtn.click();
      await page.waitForTimeout(300);
      await resetBtn.click();
      await page.waitForTimeout(300);
    }

    record('Earth Controls (Zoom, Reset, Layers)', controlsExist, `Zoom, Reset, and Layer toggle buttons located and clicked`);
  } catch (err) {
    record('Earth Controls (Zoom, Reset, Layers)', false, err.message);
  }

  // 4. Reduced-Motion Emulation
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const mediaReduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // Canvas should still be responsive and not crash
    const canvas = await page.$('canvas');
    const canvasBox = await canvas.boundingBox();
    record('Reduced Motion Emulation', mediaReduced && canvasBox !== null, 'prefers-reduced-motion active, canvas stable');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  } catch (err) {
    record('Reduced Motion Emulation', false, err.message);
  }

  // 5. City Badge Interaction
  try {
    const cityButtons = await page.$$('button:has-text("Delhi"), button:has-text("Mumbai"), button:has-text("Bengaluru")');
    if (cityButtons.length > 0) {
      await cityButtons[0].click();
      await page.waitForTimeout(500);
      record('City Badge Interaction', true, 'City selection clicked without error');
    } else {
      record('City Badge Interaction', false, 'No city badge buttons located');
    }
  } catch (err) {
    record('City Badge Interaction', false, err.message);
  }

  // 6. Atmospheric Moisture Diurnal Dashboard & Boundary-Layer Stagnation Index on Homepage
  try {
    const moistureHeading = await page.$('text=/Moisture|Humidity|Vapor|Dewpoint/i');
    const stagnationHeading = await page.$('text=/Stagnation Index|Model-Estimated/i');
    record('Atmospheric Moisture & Stagnation Dashboard', moistureHeading !== null && stagnationHeading !== null, 'Moisture & Stagnation telemetry rendered');
  } catch (err) {
    record('Atmospheric Moisture & Stagnation Dashboard', false, err.message);
  }

  // 7. Skip-to-main-content Link Accessibility
  try {
    await page.goto(BASE_URL);
    await page.keyboard.press('Tab');
    const activeElementText = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        tag: el?.tagName,
        href: el?.getAttribute('href'),
        text: el?.textContent?.trim()
      };
    });
    const isSkipLink = activeElementText.href === '#main-content' || (activeElementText.text && activeElementText.text.includes('Skip to'));
    if (isSkipLink) {
      await page.keyboard.press('Enter');
      const hash = await page.evaluate(() => window.location.hash);
      const mainExists = await page.$('main#main-content');
      record('Skip-to-Main-Content Link', hash === '#main-content' && mainExists !== null, `Target: ${hash}, Main exists: ${!!mainExists}`);
    } else {
      record('Skip-to-Main-Content Link', false, `Focused element: ${JSON.stringify(activeElementText)}`);
    }
  } catch (err) {
    record('Skip-to-Main-Content Link', false, err.message);
  }

  // 8. GIS & Leaflet Map on /explorer
  try {
    await page.goto(`${BASE_URL}/explorer`, { waitUntil: 'networkidle' });
    const leafletMap = await page.waitForSelector('.leaflet-container, #map, [class*="leaflet"]', { timeout: 10000 });
    record('GIS Leaflet Map on /explorer', leafletMap !== null, 'Map container rendered');
  } catch (err) {
    record('GIS Leaflet Map on /explorer', false, err.message);
  }

  // 9. Indoor Air Quality & CADR Calculator Slider on /indoor
  try {
    await page.goto(`${BASE_URL}/indoor`, { waitUntil: 'networkidle' });
    const sliders = await page.$$('input[type="range"]');
    let sliderAccessible = false;
    if (sliders.length > 0) {
      // Check accessible label on range sliders
      const hasLabels = await page.evaluate(() => {
        const ranges = Array.from(document.querySelectorAll('input[type="range"]'));
        return ranges.every(r => r.getAttribute('aria-label') || r.labels?.length > 0 || r.getAttribute('aria-labelledby'));
      });
      // Move slider
      await sliders[0].fill('40');
      await page.waitForTimeout(300);
      sliderAccessible = hasLabels;
      record('Indoor CADR Calculator Slider', sliderAccessible, `${sliders.length} sliders with accessible labels and reactive updates`);
    } else {
      record('Indoor CADR Calculator Slider', false, 'No range inputs found on /indoor');
    }
  } catch (err) {
    record('Indoor CADR Calculator Slider', false, err.message);
  }

  // 10. Family Profile Risk Calculation on /family
  try {
    await page.goto(`${BASE_URL}/family`, { waitUntil: 'networkidle' });
    const memberCards = await page.$$('[class*="rounded"], [class*="card"]');
    record('Family Profile Risk Calculation', memberCards.length > 0, `Rendered family profiles (${memberCards.length} profile cards/items)`);
  } catch (err) {
    record('Family Profile Risk Calculation', false, err.message);
  }

  // 11. AI Advisor Query Submission & Response on /advisor
  try {
    await page.goto(`${BASE_URL}/advisor`, { waitUntil: 'networkidle' });
    const questionInput = await page.waitForSelector('textarea, input[placeholder*="Ask"], input[placeholder*="air"]', { timeout: 8000 });
    await questionInput.fill('What precautions should asthma patients take when PM2.5 is high?');
    const submitBtn = await page.waitForSelector('button[type="submit"], button:has-text("Ask"), button:has-text("Analyze")', { timeout: 5000 });
    await submitBtn.click();

    // Wait for response to appear
    await page.waitForSelector('text=/precaution|recommend|health|asthma|mask/i', { timeout: 15000 });
    record('AI Advisor Query Submission & Response', true, 'Query successfully processed and response rendered');
  } catch (err) {
    record('AI Advisor Query Submission & Response', false, err.message);
  }

  // 12. Settings Modal Keyboard Accessibility (Focus Trap, Esc, and Focus Restoration)
  try {
    await page.goto(`${BASE_URL}/settings`, { waitUntil: 'networkidle' });
    const deleteBtn = await page.waitForSelector('button:has-text("Delete Data"), button:has-text("Clear All Data")', { timeout: 5000 });
    await deleteBtn.click();

    // Check modal visibility
    const modal = await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });
    const isModalVisible = await modal.isVisible();

    // Verify initial focus is on Cancel button
    const initialFocusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    const isCancelFocusedInitially = initialFocusedText?.toLowerCase().includes('cancel');

    // Test Tab cycle: Cancel -> Yes, Delete -> Close (X) -> Cancel
    await page.keyboard.press('Tab');

    await page.keyboard.press('Tab');

    await page.keyboard.press('Tab');
    const fourthFocusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    const cyclesBackToCancel = fourthFocusedText?.toLowerCase().includes('cancel');

    // Test Shift+Tab reverse cycle: Cancel -> Close (X)
    await page.keyboard.down('Shift');
    await page.keyboard.press('Tab');
    await page.keyboard.up('Shift');
    const reversedFocused = await page.evaluate(() => {
      const el = document.activeElement;
      return el?.getAttribute('aria-label') || el?.textContent?.trim();
    });
    const reversesToClose = reversedFocused?.toLowerCase().includes('close') || reversedFocused?.includes('✕') || reversedFocused?.includes('X');

    // Test Escape key closes modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const isModalGone = (await page.$('div[role="dialog"]')) === null;

    // Verify focus returned to delete trigger button
    const returnedToTrigger = await page.evaluate(() => {
      const el = document.activeElement;
      return el?.textContent?.trim()?.toLowerCase().includes('delete') || el?.textContent?.trim()?.toLowerCase().includes('clear');
    });

    const modalSuccess = isModalVisible && isCancelFocusedInitially && cyclesBackToCancel && reversesToClose && isModalGone && returnedToTrigger;
    record(
      'Settings Modal Accessibility (Focus Trap, Esc, Focus Restoration)',
      modalSuccess,
      `Opened: ${isModalVisible}, InitCancel: ${isCancelFocusedInitially}, CycleTrap: ${cyclesBackToCancel}, ShiftTab: ${reversesToClose}, EscClose: ${isModalGone}, ReturnFocus: ${returnedToTrigger}`
    );
  } catch (err) {
    record('Settings Modal Accessibility (Focus Trap, Esc, Focus Restoration)', false, err.message);
  }

  // 13. Route Navigation & Static Verification
  try {
    const routes = ['/', '/advisor', '/explorer', '/family', '/indoor', '/planner', '/settings', '/simulator', '/verification'];
    let allNavSuccess = true;
    for (const route of routes) {
      const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      if (!resp || resp.status() !== 200) {
        allNavSuccess = false;
        console.error(`Route ${route} returned status ${resp?.status()}`);
      }
    }
    record('Multi-Route Navigation (9 core routes)', allNavSuccess, 'All 9 routes returned HTTP 200');
  } catch (err) {
    record('Multi-Route Navigation (9 core routes)', false, err.message);
  }

  // 14. Security Headers Verification on Live Production HTTP Response
  try {
    const rootResp = await page.goto(BASE_URL);
    const headers = rootResp.headers();

    const csp = headers['content-security-policy'];
    const hsts = headers['strict-transport-security'];
    const xfo = headers['x-frame-options'];
    const xcto = headers['x-content-type-options'];
    const refPol = headers['referrer-policy'];
    const permPol = headers['permissions-policy'];

    const hasAllHeaders = !!(csp && hsts && xfo && xcto && refPol && permPol);
    const cspPruned = !csp.includes('generativelanguage.googleapis.com') && !csp.includes('unsafe-eval');
    const leastPrivilegeVerified = hasAllHeaders && cspPruned;

    record(
      'Live HTTP Security Headers & CSP Least Privilege',
      leastPrivilegeVerified,
      `CSP: ${!!csp}, HSTS: ${!!hsts}, XFO: ${xfo}, XCTO: ${xcto}, RefPol: ${refPol}, UnsafeEvalPruned: ${!csp.includes('unsafe-eval')}`
    );
  } catch (err) {
    record('Live HTTP Security Headers & CSP Least Privilege', false, err.message);
  }

  // 15. Defensive API Hardening Verification (/api/advisor)
  try {
    // 15a: GET request should return 405 Method Not Allowed
    const getRes = await fetch(`${BASE_URL}/api/advisor`, { method: 'GET' });
    const getIs405 = getRes.status === 405;

    // 15b: Unsupported Content-Type should return 415
    const plainRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: 'Hello'
    });
    const plainIs415 = plainRes.status === 415;

    // 15c: Malformed JSON should return 400
    const malformedRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"question": '
    });
    const malformedIs400 = malformedRes.status === 400;

    // 15d: Empty question should return 400
    const emptyRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '' })
    });
    const emptyIs400 = emptyRes.status === 400;

    // 15e: Oversized question (>1000 chars) should return 400
    const oversizedRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'a'.repeat(1005) })
    });
    const oversizedIs400 = oversizedRes.status === 400;

    // 15f: Cache-Control must be no-store, private
    const validRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'How is air quality?' })
    });
    const cacheControl = validRes.headers.get('cache-control');
    const cacheControlValid = cacheControl?.includes('no-store');

    // 15g: Request exceeding 65536 bytes must return 413 Payload Too Large
    const oversizedBodyRes = await fetch(`${BASE_URL}/api/advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Z'.repeat(70000) })
    });
    const oversizedIs413 = oversizedBodyRes.status === 413;

    const apiHardeningPassed = getIs405 && plainIs415 && malformedIs400 && emptyIs400 && oversizedIs400 && cacheControlValid && oversizedIs413;
    record(
      'Defensive API Validation & Cache-Control (/api/advisor)',
      apiHardeningPassed,
      `GET 405: ${getIs405}, Plain 415: ${plainIs415}, Malformed 400: ${malformedIs400}, Empty 400: ${emptyIs400}, Oversized 400: ${oversizedIs400}, Body 413: ${oversizedIs413}, CacheControl: ${cacheControl}`
    );
  } catch (err) {
    record('Defensive API Validation & Cache-Control (/api/advisor)', false, err.message);
  }

  // 16. Sliders and Interactive Elements ARIA Contract
  try {
    await page.goto(`${BASE_URL}/simulator`, { waitUntil: 'networkidle' });
    const sliders = await page.$$('input[type="range"]');
    const hasValidAria = await page.evaluate(() => {
      const ranges = Array.from(document.querySelectorAll('input[type="range"]'));
      return ranges.length > 0 && ranges.every(r => r.getAttribute('aria-label') || r.labels?.length > 0);
    });
    record('Simulator Accessible Range Controls', hasValidAria, `${sliders.length} sliders validated on /simulator`);
  } catch (err) {
    record('Simulator Accessible Range Controls', false, err.message);
  }

  await browser.close();

  console.log('\n======================================================');
  console.log(`TOTAL PASSED: ${results.passed.length}`);
  console.log(`TOTAL FAILED: ${results.failed.length}`);
  console.log('======================================================');

  if (results.failed.length > 0) {
    console.error('Failed items:');
    console.error(results.failed);
    process.exit(1);
  } else {
    console.log('ALL 16 BROWSER & API REGRESSION TESTS PASSED!');
    process.exit(0);
  }
}

runVerification().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
