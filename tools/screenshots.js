// screenshots.js — makes the Google Play phone screenshots (1080 × 1920 PNG) in store-assets/.
// A one-off helper, not part of the website. How to run it:
//   1. Serve the site locally on port 8765.
//   2. Start Edge headless:  msedge --headless=new --remote-debugging-port=9333 --user-data-dir=<temp folder> about:blank
//   3. node tools/screenshots.js
// The example patient is made up (no real patient data).
const fs = require('node:fs');
const path = require('node:path');
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const OUT = path.join(__dirname, '..', 'store-assets');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const targets = await (await fetch('http://127.0.0.1:9333/json')).json();
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  const send = (method, params = {}) => new Promise((r) => {
    const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params }));
  });
  const run = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true });
  const shot = async (name) => {
    await sleep(600);
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(r.result.data, 'base64'));
    console.log('saved', name);
  };

  // 360 × 640 CSS pixels at 3× = 1080 × 1920, a 9:16 phone screen.
  await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 3, mobile: true });
  await send('Emulation.setScrollbarsHidden', { hidden: true });

  // Example patient: 62-year-old woman, creatinine 160 µmol/L, ACR 45 mg/mmol.
  const fill = `
    document.getElementById('age').value = '62';
    document.getElementById('sex-female').checked = true;
    document.getElementById('creatinine').value = '160';
    document.getElementById('acr').value = '45';
    document.querySelector('#kidney-form button[type=submit]').click();`;
  const scrollTo = (sel, offset) =>
    run(`window.scrollTo(0, document.querySelector('${sel}').getBoundingClientRect().top + window.scrollY - ${offset}); 0`);

  await send('Page.navigate', { url: BASE + '/index.html' }); await sleep(1500);
  await shot('screenshot-1-home.png');

  await send('Page.navigate', { url: BASE + '/kidney.html' }); await sleep(1500);
  await run(fill.replace("document.querySelector('#kidney-form button[type=submit]').click();", ''));
  await shot('screenshot-2-inputs.png');

  await run(fill); await sleep(800);
  await shot('screenshot-3-results.png');

  await run("document.getElementById('map-card').open = true; 0");
  await scrollTo('#map-card', 68); // 68 = height of the teal bar plus a small gap
  await shot('screenshot-4-kdigo-map.png');

  ws.close();
})();
