// Checks the Android app (android/ folder): it carries every website file, asks for no
// permissions, keeps the same package name, and the website skips offline mode inside it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { APP_FILES } = require('../sw.js');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const gradle = read('android/app/build.gradle.kts');
const manifest = read('android/app/src/main/AndroidManifest.xml');

// The copy list in build.gradle.kts, e.g. "index.html", "css/**"
const block = gradle.match(/val webAppFiles = listOf\(([\s\S]*?)\)/);
const patterns = block ? [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
const covered = (file) => patterns.some((p) =>
  p.endsWith('/**') ? file.startsWith(p.slice(0, -2)) : file === p);

test('the Android app copies every file the website needs', () => {
  assert.ok(patterns.length > 0, 'webAppFiles list not found in build.gradle.kts');
  for (const f of APP_FILES) {
    if (f === './') continue;
    assert.ok(covered(f), `${f} is not copied into the Android app (add it to webAppFiles)`);
  }
});

test('the Android app asks for no permissions', () => {
  assert.doesNotMatch(manifest, /uses-permission/);
});

test('the Android app keeps the same package name as the Play listing', () => {
  const links = JSON.parse(read('.well-known/assetlinks.json'));
  const pkg = links[0].target.package_name;
  assert.match(gradle, new RegExp(`applicationId = "${pkg.replace(/\./g, '\\.')}"`));
});

test('offline mode (service worker) is skipped inside the Android app', () => {
  assert.match(read('js/register-sw.js'), /appassets\.androidplatform\.net/);
  assert.match(read('android/app/src/main/java/io/github/nijinephro/nephrocalc/MainActivity.java'),
    /appassets\.androidplatform\.net/);
});

test('every Android launcher icon exists', () => {
  for (const d of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
    for (const n of ['ic_launcher.png', 'ic_launcher_foreground.png']) {
      const p = `android/app/src/main/res/mipmap-${d}/${n}`;
      assert.ok(fs.existsSync(path.join(root, p)), `missing ${p}`);
    }
  }
});
