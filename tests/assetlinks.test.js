// Checks the Digital Asset Links file that lets the Android app open without a browser bar.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const links = JSON.parse(fs.readFileSync(path.join(root, '.well-known', 'assetlinks.json'), 'utf8'));

test('assetlinks.json names the Android app and has valid SHA-256 fingerprints', () => {
  assert.ok(Array.isArray(links) && links.length >= 1);
  for (const entry of links) {
    assert.deepEqual(entry.relation, ['delegate_permission/common.handle_all_urls']);
    assert.equal(entry.target.namespace, 'android_app');
    assert.equal(entry.target.package_name, 'io.github.nijinephro.nephrocalc');
    assert.ok(entry.target.sha256_cert_fingerprints.length >= 1);
    for (const fp of entry.target.sha256_cert_fingerprints) {
      assert.match(fp, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/, `bad fingerprint: ${fp}`);
    }
  }
});

test('GitHub Pages will serve the .well-known folder (.nojekyll present)', () => {
  assert.ok(fs.existsSync(path.join(root, '.nojekyll')));
});
