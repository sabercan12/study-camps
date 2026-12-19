/* ===== لينك المحاضرة =====
   زرار «شارك» في عارض الملخص بيكوپی لينك للمحاضرة نفسها، واللينك بيفتح التطبيق
   على المحاضرة دي على أي جهاز لأول مرة، من غير كود ولا تسجيل.
   اللينك مفيهوش أي بيانات شخصية: رقم المادة ورقم المحاضرة بس. */
(function () {
  var BTN = 'sz-lec-share', TOAST = 'sz-lec-toast';
  var data = null, loading = false, waiters = [];

  function hash() { return location.hash || ''; }
  function deepMatch() { return /^#\/lec\/([a-z0-9-]+)\/(\d+)/i.exec(hash()); }
  function base() {
    try { return location.origin + location.pathname; } catch (e) { return ''; }
  }

  function load(cb) {
    if (data) return cb(data);
    waiters.push(cb);
    if (loading) return;
    loading = true;
    fetch('./assets/summaries.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { data = j; })
      .catch(function () { data = { subjects: [] }; })
      .then(function () {
        loading = false;
        var w = waiters; waiters = [];
        w.forEach(function (f) { try { f(data); } catch (e) {} });
      });
  }

  function subjects() { return (data && data.subjects) || []; }

  function linkFor(subId, lecN) { return base() + '#/lec/' + subId + '/' + lecN; }

  /* بنلاقي المحاضرة من ملف الـPDF اللي العارض فاتحه، مش من العنوان. */
  function find(pred) {
    var out = null;
    subjects().forEach(function (s) {
      (s.items || []).forEach(function (it, i) {
        if (!out && pred(s, it, i)) out = { sub: s, item: it, lec: i + 1 };
      });
    });
    return out;
  }

  function toast(txt) {
    var t = document.getElementById(TOAST);
    if (!t) {
      t = document.createElement('div');
      t.id = TOAST;
      t.dir = 'rtl';
      document.body.appendChild(t);
    }
    t.textContent = txt;
    t.classList.add('is-on');
    clearTimeout(t.__tm);
    t.__tm = setTimeout(function () { t.classList.remove('is-on'); }, 2200);
  }

  function copy(txt) {
    return new Promise(function (res, rej) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(res, function () { legacy(); });
      } else legacy();
      function legacy() {
        try {
          var ta = document.createElement('textarea');
          ta.value = txt; ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? res() : rej(new Error('copy'));
        } catch (e) { rej(e); }
      }
    });
  }

  function share(link, title) {
    if (navigator.share) {
      navigator.share({ title: title, text: title, url: link }).catch(function () {
        copy(link).then(function () { toast('اتنسخ لينك المحاضرة'); }, function () { toast('مش قادر أنسخ اللينك'); });
      });
      return;
    }
    copy(link).then(function () { toast('اتنسخ لينك المحاضرة'); }, function () { manual(link); });
  }

  /* لو النسخ اتمنع من المتصفح: بنعرض اللينك في خانة ينسخها بإيده. */
  function manual(link) {
    var old = document.getElementById('sz-lec-copy');
    if (old) old.remove();
    var w = document.createElement('div');
    w.id = 'sz-lec-copy';
    w.dir = 'rtl';
    w.innerHTML = '<div class="c-panel"><strong>لينك المحاضرة</strong>'
      + '<span class="c-h">اضغط على اللينك وانسخه</span>'
      + '<input type="text" readonly><button type="button">اقفل</button></div>';
    document.body.appendChild(w);
    var inp = w.querySelector('input');
    inp.value = link;
    inp.addEventListener('focus', function () { try { inp.select(); } catch (e) {} });
    inp.addEventListener('click', function () { try { inp.select(); } catch (e) {} });
    w.querySelector('button').addEventListener('click', function () { w.remove(); });
    w.addEventListener('click', function (e) { if (e.target === w) w.remove(); });
    try { inp.focus(); } catch (e) {}
  }

  /* ---------- زرار الشارك في عارض الملخص ---------- */
  function attach() {
    var view = document.getElementById('sz-sum-view');
    if (!view || !view.classList.contains('is-open')) return;
    var top = view.querySelector('.sz-sum-view-top');
    var pdf = document.getElementById('sz-sum-pdf');
    if (!top || !pdf) return;
    var href = pdf.getAttribute('href') || '';
    if (!href) return;
    load(function () {
      var hit = find(function (s, it) { return it.file === href; });
      var old = document.getElementById(BTN);
      if (!hit) { if (old) old.remove(); return; }
      if (old) { old.__link = linkFor(hit.sub.id, hit.lec); old.__title = hit.item.title; return; }
      var b = document.createElement('button');
      b.id = BTN;
      b.type = 'button';
      b.className = 'sz-lec-share';
      b.setAttribute('aria-label', 'شارك لينك المحاضرة');
      b.innerHTML = '<span aria-hidden="true">\u{1F517}</span>';
      b.__link = linkFor(hit.sub.id, hit.lec);
      b.__title = hit.item.title;
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        share(b.__link, b.__title || 'محاضرة');
      });
      var close = top.querySelector('.sz-sum-x, .sz-sum-close, button');
      if (close && close.parentNode === top) top.insertBefore(b, close);
      else top.appendChild(b);
    });
  }

  var obs = new MutationObserver(function () { try { attach(); } catch (e) {} });
  obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

  /* ---------- فتح اللينك ---------- */
  function openFromHash() {
    var m = deepMatch();
    if (!m) return;
    var subId = decodeURIComponent(m[1]).toLowerCase(), lecN = parseInt(m[2], 10);
    load(function () {
      var sub = null;
      subjects().forEach(function (s) {
        if (sub && sub === s) return;
        if ((s.id || '').toLowerCase() === subId || (s.code || '').toLowerCase() === subId) sub = s;
      });
      if (!sub) { fail('المحاضرة دي مش موجودة في التطبيق.'); return; }
      var it = (sub.items || [])[lecN - 1];
      if (!it) { fail('المحاضرة رقم ' + lecN + ' مش موجودة في المادة دي.'); return; }
      var tries = 0;
      (function go() {
        tries++;
        var app = window.__szApp;
        if (app && typeof app.openSummary === 'function') {
          try {
            app.openSummary(it);
            var t = document.getElementById('sz-sum-title');
            if (t) t.textContent = it.title;
            document.title = it.title + ' · ملخصاتي';
          } catch (e) { fail('مش قادر أفتح المحاضرة.'); }
          return;
        }
        if (tries < 60) setTimeout(go, 150);
        else fail('مش قادر أفتح المحاضرة.');
      })();
    });
  }

  function fail(txt) {
    var d = document.createElement('div');
    d.id = 'sz-lec-miss';
    d.dir = 'rtl';
    d.innerHTML = '<div class="m-ic">\u{1F4C4}</div><div class="m-t">اللينك مش شغال</div><div class="m-b"></div>'
      + '<button type="button">افتح التطبيق</button>';
    d.querySelector('.m-b').textContent = txt;
    d.querySelector('button').addEventListener('click', function () {
      try { history.replaceState(null, '', base()); } catch (e) {}
      location.reload();
    });
    document.body.appendChild(d);
  }

  window.addEventListener('hashchange', function () { if (deepMatch()) openFromHash(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openFromHash);
  else openFromHash();
})();

/* ستايل الزرار والتوست */
(function () {
  var CSS = ''
    + '.sz-lec-share{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;flex:0 0 auto;'
    + 'border:1px solid #cfe3d8;border-radius:10px;background:#f1f8f4;color:#0f5132;font-size:15px;line-height:1;cursor:pointer;padding:0}'
    + 'html[data-sz-theme="dark"] .sz-lec-share{background:#14291f;border-color:#2f6b52;color:#7ee2b8}'
    + '.sz-lec-share:active{transform:scale(.95)}'
    + '#sz-lec-toast{position:fixed;left:50%;bottom:26px;transform:translate(-50%,12px);z-index:9999;opacity:0;'
    + 'background:#0f5132;color:#fff;font-size:12.5px;font-weight:700;padding:9px 16px;border-radius:99px;pointer-events:none;'
    + 'transition:opacity .18s,transform .18s;box-shadow:0 8px 22px rgba(0,0,0,.25);max-width:86vw;text-align:center}'
    + '#sz-lec-toast.is-on{opacity:1;transform:translate(-50%,0)}'
    + '#sz-lec-miss{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;'
    + 'gap:8px;padding:28px;text-align:center;background:#fff;color:#123}'
    + 'html[data-sz-theme="dark"] #sz-lec-miss{background:#0b1a14;color:#dff3ea}'
    + '#sz-lec-miss .m-ic{font-size:34px}'
    + '#sz-lec-miss .m-t{font-size:16px;font-weight:800}'
    + '#sz-lec-miss .m-b{font-size:12.5px;color:#5b7280;max-width:300px;line-height:1.7}'
    + '#sz-lec-copy{position:fixed;inset:0;z-index:9999;background:rgba(6,20,15,.5);display:flex;align-items:flex-end}'
    + '#sz-lec-copy .c-panel{width:100%;background:#fff;border-radius:18px 18px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;box-shadow:0 -10px 30px rgba(0,0,0,.25)}'
    + 'html[data-sz-theme="dark"] #sz-lec-copy .c-panel{background:#102019}'
    + '#sz-lec-copy strong{font-size:14px;color:#0f5132}'
    + 'html[data-sz-theme="dark"] #sz-lec-copy strong{color:#7ee2b8}'
    + '#sz-lec-copy .c-h{font-size:11.5px;color:#5b7280}'
    + '#sz-lec-copy input{width:100%;box-sizing:border-box;border:1px solid #cfe3d8;border-radius:10px;padding:10px;font:inherit;font-size:11.5px;direction:ltr;background:#f7fbf9;color:#123}'
    + '#sz-lec-copy button{min-height:42px;border:0;border-radius:12px;background:#0f5132;color:#fff;font:inherit;font-weight:800;font-size:13px;cursor:pointer}'
    + '#sz-lec-miss button{margin-top:10px;min-height:42px;padding:0 20px;border:0;border-radius:12px;background:#0f5132;color:#fff;font:inherit;font-weight:800;font-size:13px;cursor:pointer}';
  var s = document.getElementById('sz-lec-css');
  if (!s) { s = document.createElement('style'); s.id = 'sz-lec-css'; }
  s.textContent = CSS;
  if (!s.parentNode) (document.head || document.documentElement).appendChild(s);
})();
