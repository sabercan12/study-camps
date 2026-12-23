/* تثبيت التطبيق على الشاشة: كارت صغير في آخر الرئيسية، بيظهر مرة واحدة بس،
   وبيختفي خالص لو اتداس «مش دلوقتي» أو لو التطبيق متثبت أصلاً.
   على أندرويد/كروم بيستخدم نافذة التثبيت الرسمية، وعلى آيفون بيعرض الخطوات. */
(function () {
  var DISMISS = 'sz.install.dismiss.v2', DONE = 'sz.install.done.v1';
  var deferred = null, shown = false;

  var CSS = '' +
    '#sz-install-card{box-sizing:border-box;width:100%;display:flex;align-items:center;gap:8px;background:#fff;' +
    'border:1px solid #cfe5da;border-radius:12px;padding:8px 10px;margin:0;direction:rtl;text-align:right;' +
    'font-family:inherit}' +
    '#sz-install-card .in-ic{font-size:10px;font-weight:800;color:#1d8a6b;background:#e9f7ef;border-radius:8px;' +
    'padding:3px 6px;line-height:1.2;flex:0 0 auto}' +
    '#sz-install-card .in-tx{flex:1;min-width:0}' +
    '#sz-install-card .in-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}' +
    '#sz-install-card .in-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}' +
    '#sz-install-card .in-go{border:0;background:#0f5132;color:#fff;font-family:inherit;font-weight:800;font-size:12px;' +
    'border-radius:10px;padding:8px 14px;min-height:34px;cursor:pointer;flex:0 0 auto}' +
    '#sz-install-card .in-x{border:0;background:transparent;color:#7d9a8f;font-family:inherit;font-size:16px;line-height:1;' +
    'padding:6px 4px;cursor:pointer;flex:0 0 auto}' +
    'html[data-sz-theme="dark"] #sz-install-card{background:#0f1d18;border-color:#1e3a30}' +
    'html[data-sz-theme="dark"] #sz-install-card .in-ic{background:#153328;color:#a8e6c8}' +
    'html[data-sz-theme="dark"] #sz-install-card .in-t{color:#d8f0e4}' +
    'html[data-sz-theme="dark"] #sz-install-card .in-s{color:#9db8ab}' +
    'html[data-sz-theme="dark"] #sz-install-card .in-go{background:#1d8a6b;color:#fff}';

  function injectCss() {
    if (document.getElementById('sz-install-css')) return;
    var s = document.createElement('style'); s.id = 'sz-install-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  /* «مش دلوقتي» بيسكت الكارت للجلسة دي بس. التطبيق لو ماتثبتش، الكارت بيرجع في أول فتحة
     بعدها — عشان لو اتقفل مرة بالغلط ما يبقاش خلاص مفيش طريق للتثبيت من جوه التطبيق. */
  function ss(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function setSs(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function setLs(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function standalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
      if (window.navigator && window.navigator.standalone) return true;
    } catch (e) {}
    return false;
  }
  function isIos() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function kill() {
    var c = document.getElementById('sz-install-card');
    if (c && c.parentNode) c.parentNode.removeChild(c);
    shown = false;
  }
  function dismiss() { setSs(DISMISS, '1'); kill(); }

  function build() {
    var c = document.createElement('div');
    c.id = 'sz-install-card';
    var ic = document.createElement('span'); ic.className = 'in-ic'; ic.textContent = 'تثبيت';
    var tx = document.createElement('span'); tx.className = 'in-tx';
    var t = document.createElement('span'); t.className = 'in-t';
    var s = document.createElement('span'); s.className = 'in-s';
    tx.appendChild(t); tx.appendChild(s);
    var go = document.createElement('button'); go.type = 'button'; go.className = 'in-go';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'in-x'; x.textContent = '\u00d7';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', dismiss);
    c.appendChild(ic); c.appendChild(tx); c.appendChild(go); c.appendChild(x);

    if (deferred) {
      t.textContent = 'ثبّت التطبيق';
      s.textContent = 'على شاشتك، ويفتح من غير نت.';
      go.textContent = 'تثبيت';
      go.addEventListener('click', function () {
        var p = deferred;
        deferred = null;
        go.disabled = true;
        try {
          p.prompt();
          p.userChoice.then(function (r) {
            if (r && r.outcome === 'accepted') { setLs(DONE, '1'); kill(); }
            else { go.disabled = false; }
          }).catch(function () { go.disabled = false; });
        } catch (e) { go.disabled = false; }
      });
    } else if (isIos()) {
      t.textContent = 'ثبّت التطبيق';
      s.textContent = 'سفاري: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية».';
      go.textContent = 'تمام';
      go.addEventListener('click', dismiss);
    } else {
      return null;
    }
    return c;
  }

  function place() {
    if (shown) {
      /* لو الكارت اتحط قبل ما الهيرو يظهر، بيتنقل تحت الهيرو على طول أول ما يظهر */
      var c0 = document.getElementById('sz-install-card');
      var t0 = document.querySelector('main.file-card > .cp-top');
      if (c0 && t0 && t0.parentNode && c0.previousSibling !== t0) t0.parentNode.insertBefore(c0, t0.nextSibling);
      return;
    }
    if (ss(DISMISS) || ls(DONE)) return;
    if (standalone()) return;
    if (!deferred && !isIos()) return;
    var card = build();
    if (!card) return;
    var box = window.__szHomeBox ? window.__szHomeBox() : null;
    var host = box || document.getElementById('sz-secs');
    if (!host) return;
    /* الكارت بيتحط تحت الهيرو على طول — أول حاجة تحت العنوان — عشان يبان من غير ما ينزل لتحت */
    var top = document.querySelector('main.file-card > .cp-top');
    var secs = document.getElementById('sz-secs');
    if (top && top.parentNode) top.parentNode.insertBefore(card, top.nextSibling);
    else if (secs && secs.parentNode) secs.parentNode.insertBefore(card, secs);
    else if (host.firstChild) host.insertBefore(card, host.firstChild);
    else host.appendChild(card);
    shown = true;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    place();
  });
  window.addEventListener('appinstalled', function () {
    setLs(DONE, '1');
    kill();
  });

  function boot() {
    injectCss();
    [1200, 2500, 4500, 7000].forEach(function (ms) { setTimeout(place, ms); });
    setInterval(place, 4000);
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 300);
  else document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
})();
