(function () {
  'use strict';
  let ready = false;
  const progress = message => { console.info('[Startup] ' + message); window.ChaseNative?.event(String(message)); };
  progress('Startup JavaScript executed');
  document.addEventListener('DOMContentLoaded', () => progress('HTML DOM ready'), {once:true});
  function fail(message) {
    const text = 'CHASE AM! could not start: ' + String(message).slice(0, 8000);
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
    progress,
    ready: function () {
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        progress("Renderer ready; revealing game menu");
        ready = true; window.ChaseNative?.ready();
      }); });
    }
  };
  window.addEventListener('error', function (event) {
    if (event.target && event.target !== window) {
      if (event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK') fail('Local resource failed: ' + (event.target.src || event.target.href));
    } else fail((event.error?.stack || event.message || 'JavaScript error') + ' at ' + (event.filename || '') + ':' + (event.lineno || 0));
  }, true);
  window.addEventListener('unhandledrejection', function (event) { fail(event.reason?.stack || event.reason?.message || event.reason || 'Unhandled promise failure'); });
})();
