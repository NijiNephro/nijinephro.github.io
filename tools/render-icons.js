// render-icons.js: makes every app icon and the Play feature graphic from icons/logo.svg.
// This is a one-off helper, not part of the website. Run it again only if the logo changes:
//   node tools/render-icons.js            (writes icons/ and store-assets/)
//   node tools/render-icons.js <folder>   (writes everything into <folder>, for previewing)
// It draws with Microsoft Edge in the background (headless), so nothing needs installing.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const PREVIEW = process.argv[2];
const ICONS = PREVIEW || path.join(ROOT, 'icons');
const STORE = PREVIEW || path.join(ROOT, 'store-assets');
const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find((p) => fs.existsSync(p));
const PORT = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const logo = 'data:image/svg+xml;base64,' +
  fs.readFileSync(path.join(ROOT, 'icons', 'logo.svg')).toString('base64');

// One icon: a white tile (rounded or square) with the logo drawn at `scale` of the tile.
// Maskable icons keep the logo inside Android's safe zone (the middle 80% circle).
function iconHtml(size, rounded, scale) {
  return `<meta charset="utf-8"><body style="margin:0;background:transparent">
    <div style="width:${size}px;height:${size}px;background:#fff;border-radius:${rounded ? '22%' : '0'};
      display:flex;align-items:center;justify-content:center;overflow:hidden">
      <img src="${logo}" style="width:${scale * 100}%;height:${scale * 100}%"></div></body>`;
}

const icons = [
  { dir: ICONS, name: 'kidney-icon-192.png', size: 192, rounded: true, scale: 1 },
  { dir: ICONS, name: 'kidney-icon-512.png', size: 512, rounded: true, scale: 1 },
  { dir: ICONS, name: 'kidney-icon-maskable-512.png', size: 512, rounded: false, scale: 0.78 },
  { dir: ICONS, name: 'kidney-apple-touch-icon.png', size: 180, rounded: false, scale: 0.9 },
  { dir: ICONS, name: 'kidney-favicon-32.png', size: 32, rounded: true, scale: 1.08 },
  // Google Play rounds the corners itself, so this one is a full square.
  { dir: STORE, name: 'play-icon-512.png', size: 512, rounded: false, scale: 0.9 },
];

const featureHtml = `<meta charset="utf-8"><body style="margin:0">
  <div style="width:1024px;height:500px;box-sizing:border-box;padding:0 64px;display:flex;align-items:center;gap:40px;
    background:linear-gradient(135deg,#ffffff 0%,#eaf3fc 100%);font-family:'Segoe UI',Arial,sans-serif;color:#0b3f86">
    <img src="${logo}" style="width:340px;height:340px;flex:none">
    <div>
      <div style="font-size:64px;font-weight:700;letter-spacing:-1px">NijiNephroCalc</div>
      <div style="font-size:30px;margin-top:10px;color:#1a5fae">eGFR \u00b7 KDIGO CKD stage \u00b7 KFRE</div>
      <div style="height:4px;width:420px;margin:22px 0 18px;border-radius:2px;
        background:linear-gradient(90deg,#14a64a,#f4d20c,#f7941d,#e5322b)"></div>
      <div style="font-size:24px;color:#41566e">Race-free \u00b7 Works offline \u00b7 No data collected</div>
    </div>
  </div></body>`;

(async () => {
  if (!EDGE) throw new Error('Microsoft Edge was not found.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-icons-'));
  const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let targets;
    for (let i = 0; i < 50 && !targets; i++) {
      try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch { await sleep(200); }
    }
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
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

    const render = async (html, w, h, file) => {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') });
      await sleep(500);
      const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(r.result.data, 'base64'));
      console.log('saved', path.relative(ROOT, file) || file);
    };

    for (const ic of icons) {
      await render(iconHtml(ic.size, ic.rounded, ic.scale), ic.size, ic.size, path.join(ic.dir, ic.name));
    }
    await render(featureHtml, 1024, 500, path.join(STORE, 'feature-graphic-1024x500.png'));
    ws.close();
  } finally {
    edge.kill();
  }
})();
