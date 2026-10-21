(function () {
  'use strict';
  let ready = false;
  function fail(message) {
    const text = 'CHASE AM! could not start: ' + String(message).slice(0, 700);
    const show = function () {
      let panel = document.getElementById('loading');
      if (!panel) { panel = document.createElement('div'); panel.id = 'loading'; document.body.appendChild(panel); }
      panel.hidden = false; panel.textContent = text;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show, {once: true}); else show();
    if (!ready) window.ChaseNative?.failed(text);
    console.error(text);
  }
  window.chaseStartup = {
    fail,
    ready: function () {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        ready = true; window.ChaseNative?.ready();
      }); });
    }
  };
  window.addEventListener('error', function (event) {
    if (event.target && event.target !== window) {
      if (event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK') fail('Local resource failed: ' + (event.target.src || event.target.href));
    } else fail((event.message || 'JavaScript error') + ' at ' + (event.filename || '') + ':' + (event.lineno || 0));
  }, true);
  window.addEventListener('unhandledrejection', function (event) { fail(event.reason?.message || event.reason || 'Unhandled promise failure'); });
})();
