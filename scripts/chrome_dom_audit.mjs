import { execSync } from 'child_process';

const CHROME = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"';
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

console.log('=== CHROME HEADLESS BROWSER AUDIT ===');
const results = [];

for (const route of ROUTES) {
  const url = `http://localhost:3000${route}`;
  try {
    const cmd = `${CHROME} --headless=new --dump-dom --virtual-time-budget=4000 --user-data-dir="C:\\Users\\KIIT\\AppData\\Local\\Temp\\chrome-audit" "${url}"`;
    const html = execSync(cmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });

    const hasCanvas = html.includes('<canvas');
    const hasLeaflet = html.includes('leaflet-container') || html.includes('leaflet-map');
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const h1 = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').trim() : '';
    const buttonMatches = html.match(/<button[^>]*>([\s\S]*?)<\/button>/gi) || [];
    const inputMatches = html.match(/<input[^>]*>/gi) || [];
    const sliderMatches = (html.match(/type=["']range["']/gi) || []).length;
    const selectMatches = (html.match(/<select[^>]*>/gi) || []).length;
    const errorAlerts = html.match(/class=["'][^"']*(?:text-red|bg-red|border-red)[^"']*["']/gi) || [];

    results.push({
      route,
      h1,
      hasCanvas,
      hasLeaflet,
      buttonCount: buttonMatches.length,
      inputCount: inputMatches.length,
      sliderCount: sliderMatches,
      selectCount: selectMatches,
      errorAlertCount: errorAlerts.length,
      htmlLength: html.length,
      status: 'RENDERED_OK'
    });
  } catch (err) {
    results.push({
      route,
      status: 'FAILED',
      error: err.message
    });
  }
}

console.log(JSON.stringify(results, null, 2));
