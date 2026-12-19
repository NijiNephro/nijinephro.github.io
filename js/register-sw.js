/* register-sw.js — switches on offline support (see sw.js).
   Service workers only work on a real web address (https:// or localhost), not when a file
   is opened by double-clicking, so in that case this quietly does nothing. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  // Inside the Android app the files are already packed in the app, so offline support isn't needed.
  if (location.hostname === 'appassets.androidplatform.net') return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {
      // Offline support is a bonus; the calculators still work without it.
    });
  });
})();
