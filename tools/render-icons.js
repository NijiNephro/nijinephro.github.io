// render-icons.js: makes every app icon and the Play feature graphic from store-assets/app-symbol.svg.
// This is a one-off helper, not part of the website. Run it again only if the logo changes:
//   node tools/render-icons.js            (writes icons/, store-assets/ and the Android app icons)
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
const ANDROID_RES = PREVIEW || path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find((p) => fs.existsSync(p));
const PORT = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The store banner keeps the same teal as the home page (css/style.css, .hero), with the logo on a white tile.
const TEAL = 'linear-gradient(135deg,#008a7a 0%,#005a5c 50%,#003b4a 100%)';

const logo = 'data:image/svg+xml;base64,' +
  fs.readFileSync(path.join(ROOT, 'store-assets', 'app-symbol.svg')).toString('base64');

// One icon: a white tile (rounded or square) with the logo drawn at `scale` of the tile.
// Maskable icons keep the logo inside Android's safe zone (the middle 80% circle).
// transparent: no tile (the Android app's adaptive icon supplies its own background).
function iconHtml(size, rounded, scale, transparent) {
  return `<meta charset="utf-8"><body style="margin:0;background:transparent">
    <div style="width:${size}px;height:${size}px;background:${transparent ? 'transparent' : '#fff'};border-radius:${rounded ? '22%' : '0'};
      display:flex;align-items:center;justify-content:center;overflow:hidden">
      <img src="${logo}" style="width:${scale * 100}%;height:${scale * 100}%"></div></body>`;
}

const icons = [
  { dir: ICONS, name: 'kidney-icon-192.png', size: 192, rounded: true, scale: 0.9 },
  { dir: ICONS, name: 'kidney-icon-512.png', size: 512, rounded: true, scale: 0.9 },
  { dir: ICONS, name: 'kidney-icon-maskable-512.png', size: 512, rounded: false, scale: 0.74 },
  { dir: ICONS, name: 'kidney-apple-touch-icon.png', size: 180, rounded: false, scale: 0.9 },
  { dir: ICONS, name: 'kidney-favicon-32.png', size: 32, rounded: true, scale: 0.98 },
  // Google Play rounds the corners itself, so this one is a full square.
  { dir: STORE, name: 'play-icon-512.png', size: 512, rounded: false, scale: 0.9 },
];

// Android app icons, one set per screen density (1x = mdpi ... 4x = xxxhdpi).
//  - ic_launcher.png: a rounded white tile, for Android 7 and older.
//  - ic_launcher_foreground.png: the logo alone on a 108 dp canvas for adaptive icons (Android 8+).
//    Android may cut the icon to a 66 dp circle, so the logo is kept small enough to stay inside it.
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, x] of Object.entries(densities)) {
  const dir = PREVIEW ? ANDROID_RES : path.join(ANDROID_RES, 'mipmap-' + name);
  const suffix = PREVIEW ? '-' + name : '';
  icons.push({ dir, name: `ic_launcher${suffix}.png`, size: 48 * x, rounded: true, scale: 0.92 });
  icons.push({ dir, name: `ic_launcher_foreground${suffix}.png`, size: 108 * x, rounded: false, scale: 0.56, transparent: true });
}

const featureHtml = `<meta charset="utf-8"><body style="margin:0">
  <div style="width:1024px;height:500px;box-sizing:border-box;padding:0 64px;display:flex;align-items:center;gap:40px;
    background:${TEAL};font-family:'Segoe UI',Arial,sans-serif;color:#fff">
    <div style="width:340px;height:340px;flex:none;background:#fff;border-radius:22%;display:flex;align-items:center;justify-content:center">
      <img src="${logo}" style="width:90%;height:90%"></div>
    <div>
      <div style="font-size:64px;font-weight:700;letter-spacing:-1px">NijiNephro<span style="color:#f3cd74">Calc</span></div>
      <div style="font-size:30px;margin-top:10px;color:#d5fffa">eGFR \u00b7 KDIGO CKD stage \u00b7 KFRE</div>
      <div style="height:4px;width:420px;margin:22px 0 18px;border-radius:2px;
        background:#d9a531"></div>
      <div style="font-size:24px;color:#fff">Race-free \u00b7 Works offline \u00b7 No data collected</div>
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
      await render(iconHtml(ic.size, ic.rounded, ic.scale, ic.transparent), ic.size, ic.size, path.join(ic.dir, ic.name));
    }
    await render(featureHtml, 1024, 500, path.join(STORE, 'feature-graphic-1024x500.png'));
    ws.close();
  } finally {
    edge.kill();
  }
})();
