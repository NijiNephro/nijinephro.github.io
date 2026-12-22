/* sw.js — the "service worker": a small background helper that lets the app work offline.

   How it works, in plain English:
   - The first time the site is opened online, it saves a copy of every file listed below.
   - After that, each time a page is opened it tries the internet first, so you always get the
     latest version (important for a medical app: a corrected formula reaches you straight away).
   - If there is no internet, or it takes longer than 3 seconds, it uses the saved copy instead.
   - It never saves or sends anything you type: only the app's own files are stored.

   When you add a new file to the app, add it to APP_FILES too. (A test checks this.)
   When you change files, bump CACHE_VERSION so old saved copies are cleared. */

var CACHE_VERSION = 'v9';
var CACHE_NAME = 'nijinephrocalc-' + CACHE_VERSION;
var NETWORK_TIMEOUT_MS = 3000;

var APP_FILES = [
  './',
  'index.html',
  'kidney.html',
  'guides.html',
  'privacy.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/formulas.js',
  'js/calculators.js',
  'js/validation.js',
  'js/ui.js',
  'js/register-sw.js',
  'js/pages/kidney.js',
  'js/pages/guides.js',
  'icons/kidney-icon-192.png',
  'icons/kidney-icon-512.png',
  'icons/kidney-icon-maskable-512.png',
  'icons/kidney-apple-touch-icon.png',
  'icons/kidney-favicon-32.png',
  'icons/logo.svg',
  'icons/company-logo.webp'
];

// Node (tests) can read the file list; the rest only runs in the browser.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { APP_FILES: APP_FILES, CACHE_VERSION: CACHE_VERSION };
} else {

  // 1. Install: save a copy of every app file.
  self.addEventListener('install', function (event) {
    event.waitUntil(
      caches.open(CACHE_NAME)
        .then(function (cache) { return cache.addAll(APP_FILES); })
        .then(function () { return self.skipWaiting(); })
    );
  });

  // 2. Activate: delete saved copies from older versions.
  self.addEventListener('activate', function (event) {
    event.waitUntil(
      caches.keys().then(function (names) {
        return Promise.all(names.map(function (name) {
          if (name.indexOf('nijinephrocalc-') === 0 && name !== CACHE_NAME) {
            return caches.delete(name);
          }
        }));
      }).then(function () { return self.clients.claim(); })
    );
  });

  // 3. Fetch: internet first (with a time limit), saved copy if offline.
  self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (request.method !== 'GET') return;
    if (new URL(request.url).origin !== self.location.origin) return; // only our own files

    event.respondWith(new Promise(function (resolve) {
      var settled = false;
      function useCache() {
        if (settled) return;
        caches.match(request, { ignoreSearch: true }).then(function (cached) {
          if (cached && !settled) { settled = true; resolve(cached); }
        });
      }

      var timer = setTimeout(useCache, NETWORK_TIMEOUT_MS);

      fetch(request).then(function (response) {
        clearTimeout(timer);
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        }
        if (!settled) { settled = true; resolve(response); }
      }).catch(function () {
        clearTimeout(timer);
        caches.match(request, { ignoreSearch: true }).then(function (cached) {
          if (settled) return;
          settled = true;
          resolve(cached || new Response('Offline, and this page has not been saved yet.', {
            status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          }));
        });
      });
    }));
  });
}
