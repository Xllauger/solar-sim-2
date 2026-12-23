/* Runs as a classic script (no module syntax): shows a hint if the
   Three.js CDN is slow or unreachable after 15 seconds. */
setTimeout(function () {
  if (!window.__solarReady) {
    var el = document.querySelector('#loading .sub');
    if (el) el.textContent = 'Still loading\u2026 Three.js comes from a CDN \u2014 check your internet connection.';
  }
}, 15000);