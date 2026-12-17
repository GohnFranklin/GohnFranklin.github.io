// Fullscreen + fit-to-window helper for the TClark is Watching web build.
// Google Sites (and other embeds) block fullscreen inside iframes, so there the
// fullscreen button opens the game in its own tab, which then offers real fullscreen.
(function () {
  var embedded = window.self !== window.top;
  var fsUrl = location.href.replace(/[?#].*$/, '') + '?fs=1';
  var lastOpen = 0;
  function openTab() {
    if (Date.now() - lastOpen < 1500) return;
    lastOpen = Date.now();
    window.open(fsUrl, '_blank');
  }
  function goFullscreen() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(el)).catch(function () {});
  }
  window.tclarkFullscreen = function () { embedded ? openTab() : goFullscreen(); };

  if (embedded) {
    // Unity's own fullscreen calls land here: open a new tab instead (only on a real click/key press).
    ['requestFullscreen', 'webkitRequestFullscreen'].forEach(function (name) {
      if (!Element.prototype[name]) return;
      Element.prototype[name] = function () {
        if (!navigator.userActivation || navigator.userActivation.isActive) openTab();
        return Promise.reject(new Error('Fullscreen opens in a new tab when embedded'));
      };
    });
  } else if (/[?&]fs=1\b/.test(location.search)) {
    document.addEventListener('DOMContentLoaded', function () {
      var b = document.createElement('button');
      b.innerHTML = '<span style="font-size:56px;display:block;margin-bottom:12px">&#x26F6;</span>Click to play fullscreen<small style="display:block;font-weight:400;font-size:15px;opacity:.7;margin-top:10px">Press Esc to leave fullscreen</small>';
      b.style.cssText = 'position:fixed;inset:0;z-index:99999;width:100%;height:100%;border:0;background:rgba(5,8,20,.82);color:#fff;font:700 30px system-ui,Segoe UI,sans-serif;cursor:pointer';
      b.onclick = function () { b.remove(); goFullscreen(); };
      document.body.appendChild(b);
    });
  }

  // Scale the fixed 960x600 desktop canvas to fit the window, keeping its shape.
  function fit() {
    var c = document.getElementById('unity-canvas');
    var box = document.getElementById('unity-container');
    if (!c || !box || box.className !== 'unity-desktop') return;
    var footer = document.getElementById('unity-footer');
    var fh = footer && getComputedStyle(footer).display !== 'none' ? footer.offsetHeight : 0;
    var s = Math.min(window.innerWidth / 960, (window.innerHeight - fh) / 600);
    c.style.width = Math.floor(960 * s) + 'px';
    c.style.height = Math.floor(600 * s) + 'px';
  }
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', fit);
  document.addEventListener('DOMContentLoaded', fit);
  window.tclarkFit = fit;
})();
