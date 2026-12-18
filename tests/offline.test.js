// Checks that offline support (sw.js) saves every file the app needs, and nothing is missing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { APP_FILES } = require('../sw.js');

const root = path.join(__dirname, '..');

test('every file in the offline list exists', () => {
  for (const f of APP_FILES) {
    if (f === './') continue;
    assert.ok(fs.existsSync(path.join(root, f)), `missing: ${f}`);
  }
});

function listFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(rel));
    else out.push(rel);
  }
  return out;
}

test('every page, script, stylesheet and icon is in the offline list', () => {
  const appFiles = [
    ...fs.readdirSync(root).filter((f) => f.endsWith('.html') || f.endsWith('.webmanifest')),
    ...listFiles('css'), ...listFiles('js'), ...listFiles('icons')
  ];
  for (const f of appFiles) {
    assert.ok(APP_FILES.includes(f), `not saved for offline use: ${f} (add it to APP_FILES in sw.js)`);
  }
});

test('every file a page links to is in the offline list', () => {
  for (const page of fs.readdirSync(root).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) {
      assert.ok(APP_FILES.includes(m[1]), `${page} links to ${m[1]}, which is not in APP_FILES`);
    }
  }
});

test('manifest is valid JSON and its icons exist', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(root, icon.src)), `missing icon: ${icon.src}`);
  }
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
});
