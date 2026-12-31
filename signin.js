/* الدخول بالحساب: زرار واضح على الرئيسية لأي جهاز جديد أو عنوان جديد.
   بيسأل الاسم والكود، ويتأكد من السيرفر، وبيحفظ بيانات العضو على الجهاز،
   وبعدها كل حاجة مبنية على العضوية (خريطة المعسكر، رجّع تقدمي، الاقتراحات) بتظهر عادي. */
(function () {
  var AUTH = 'https://camps-auth.sabercamps-auth.workers.dev';
  var MEMBER = 'camps3.member.v1', VISITOR = 'camps3.visitor.v1', DEVID = 'camps3.devid2.v1';
  var CSS = '' +
    '#sz-signin-card{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;' +
    'background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0;direction:rtl;' +
    'text-align:right;font-family:inherit;cursor:pointer}' +
    '#sz-signin-card .si-ic{font-size:10px;font-weight:800;color:#1d8a6b;background:#e9f7ef;border-radius:8px;' +
    'padding:3px 6px;line-height:1.2;flex:0 0 auto}' +
    '#sz-signin-card .si-tx{flex:1;min-width:0}' +
    '#sz-signin-card .si-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}' +
    '#sz-signin-card .si-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}' +
    '#sz-signin-card .si-go{color:#7d9a8f;font-size:14px;line-height:1;flex:0 0 auto}' +
    'html[data-sz-theme="dark"] #sz-signin-card{background:#0f1d18;border-color:#1e3a30}' +
    'html[data-sz-theme="dark"] #sz-signin-card .si-ic{background:#153328;color:#a8e6c8}' +
    'html[data-sz-theme="dark"] #sz-signin-card .si-t{color:#d8f0e4}' +
    'html[data-sz-theme="dark"] #sz-signin-card .si-s{color:#9db8ab}' +
    '#szsi-panel{position:fixed;inset:0;z-index:99997;display:none;background:rgba(8,24,18,.55);align-items:flex-end}' +
    '#szsi-panel.is-open{display:flex}' +
    '.szsi-card{box-sizing:border-box;width:100%;max-height:92vh;overflow-y:auto;-webkit-overflow-scrolling:touch;' +
    'background:#fff;border-radius:20px 20px 0 0;border-top:3px solid #1d8a6b;padding:14px 14px 20px;' +
    'direction:rtl;text-align:right;font-family:inherit}' +
    'html[data-sz-theme="dark"] .szsi-card{background:#0f1d18;border-top-color:#2f8f6f;color:#d8f0e4}' +
    '.szsi-top{display:flex;align-items:center;gap:10px;margin:0 0 6px}' +
    '.szsi-top strong{font-size:16px;font-weight:800;color:#0f5132}' +
    'html[data-sz-theme="dark"] .szsi-top strong{color:#d8f0e4}' +
    '.szsi-x{margin-inline-start:auto;border:1px solid #cfe5da;background:#f2fbf6;color:#0f5132;font:inherit;' +
    'font-weight:800;font-size:15px;line-height:1;border-radius:10px;width:34px;height:34px;cursor:pointer}' +
    'html[data-sz-theme="dark"] .szsi-x{background:#153328;border-color:#1e3a30;color:#a8e6c8}' +
    '.szsi-sub{font-size:12px;color:#4a6572;line-height:1.9;margin:0 0 12px}' +
    'html[data-sz-theme="dark"] .szsi-sub{color:#9db8ab}' +
    '.szsi-lab{display:block;font-size:11.5px;font-weight:800;color:#0f5132;margin:0 0 5px}' +
    'html[data-sz-theme="dark"] .szsi-lab{color:#a8e6c8}' +
    '.szsi-in{box-sizing:border-box;width:100%;border:1.5px solid #d7e5dd;border-radius:12px;padding:11px 12px;' +
    'font-family:inherit;font-size:14px;color:#15352c;background:#fff;margin:0 0 10px;min-height:44px}' +
    'html[data-sz-theme="dark"] .szsi-in{background:#0b1713;border-color:#1e3a30;color:#e6f4ec}' +
    '.szsi-go2{width:100%;border:0;background:#0f5132;color:#fff;font-family:inherit;font-weight:800;font-size:14px;' +
    'border-radius:12px;padding:12px;cursor:pointer;min-height:46px}' +
    '.szsi-go2:disabled{opacity:.6}' +
    '.szsi-msg{font-size:12.5px;line-height:1.85;margin-top:10px;color:#b3261e;display:none}' +
    '.szsi-msg.is-on{display:block}' +
    '.szsi-msg.is-ok{color:#0f5132}' +
    'html[data-sz-theme="dark"] .szsi-msg.is-ok{color:#7fdcb4}' +
    '.szsi-note{font-size:11px;color:#7d9a8f;line-height:1.8;margin-top:10px}' +
    'html[data-sz-theme="dark"] .szsi-note{color:#8aa79a}';

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function js(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function injectCss() {
    if (document.getElementById('szsi-css')) return;
    var s = document.createElement('style'); s.id = 'szsi-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function devId() {
    var v = null;
    try { v = localStorage.getItem(DEVID); } catch (e) {}
    if (!v) {
      v = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : ('d' + Date.now().toString(36) + Math.random().toString(36).slice(2));
      try { localStorage.setItem(DEVID, v); } catch (e) {}
    }
    return String(v).slice(0, 64);
  }
  function member() {
    var v = js(VISITOR, null);
    if (!v || !v.name) v = js(MEMBER, null);
    return (v && v.name) ? v : null;
  }
  function toast(msg, ms) {
    var t = document.getElementById('szsi-toast');
    if (!t) {
      t = el('div', '');
      t.id = 'szsi-toast';
      t.setAttribute('dir', 'rtl');
      t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:18px;z-index:100002;background:#0f5132;color:#fff;' +
        'font-family:inherit;font-size:12.5px;font-weight:700;line-height:1.8;padding:11px 14px;border-radius:14px;' +
        'box-shadow:0 10px 30px rgba(0,0,0,.3);text-align:center;opacity:0;transition:opacity .25s ease';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.style.opacity = '1'; });
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.style.opacity = '0'; }, ms || 3800);
  }

  /* ---------- الشيت ---------- */
  var panel = null;
  function build() {
    if (panel) return panel;
    panel = el('div', '');
    panel.id = 'szsi-panel';
    var card = el('div', 'szsi-card');
    var top = el('div', 'szsi-top');
    top.appendChild(el('strong', null, 'ادخل بحسابك'));
    var x = el('button', 'szsi-x', '\u00d7'); x.type = 'button';
    x.addEventListener('click', close);
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(el('div', 'szsi-sub', 'اكتب اسمك زي ما سجلت بيه بالظبط، والكود اللي معاك. بعد كده تقدمك وخريطة المعسكر بيفضلوا معاك على الجهاز ده.'));
    card.appendChild(el('label', 'szsi-lab', 'الاسم'));
    var nm = el('input', 'szsi-in'); nm.id = 'szsi-name'; nm.type = 'text'; nm.setAttribute('autocomplete', 'name');
    nm.setAttribute('placeholder', 'الاسم الأول واسم العيلة');
    card.appendChild(nm);
    card.appendChild(el('label', 'szsi-lab', 'الكود'));
    var cd = el('input', 'szsi-in'); cd.id = 'szsi-code'; cd.type = 'text';
    cd.setAttribute('autocomplete', 'off'); cd.setAttribute('autocapitalize', 'characters');
    cd.setAttribute('placeholder', 'زي ABC-1234');
    card.appendChild(cd);
    var go = el('button', 'szsi-go2', 'دخول'); go.type = 'button'; go.id = 'szsi-go';
    card.appendChild(go);
    var msg = el('div', 'szsi-msg'); msg.id = 'szsi-msg';
    card.appendChild(msg);
    card.appendChild(el('div', 'szsi-note', 'الكود بيربط جهازك بحسابك. لو الكود مش معاك، كلم المسؤول.'));
    panel.appendChild(card);
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    go.addEventListener('click', submit);
    cd.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    nm.addEventListener('keydown', function (e) { if (e.key === 'Enter') { try { cd.focus(); } catch (e2) {} } });
    document.body.appendChild(panel);
    return panel;
  }
  function open() {
    build();
    var m = document.getElementById('szsi-msg');
    if (m) { m.className = 'szsi-msg'; m.textContent = ''; }
    panel.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    var n = document.getElementById('szsi-name');
    if (n) setTimeout(function () { try { n.focus(); } catch (e) {} }, 120);
  }
  window.__szOpenSignin = open;
  function close() {
    if (panel) panel.classList.remove('is-open');
    try { document.documentElement.style.overflow = ''; } catch (e) {}
  }
  function say(txt, ok) {
    var m = document.getElementById('szsi-msg');
    if (!m) return;
    m.textContent = txt;
    m.className = 'szsi-msg is-on' + (ok ? ' is-ok' : '');
  }

  function submit() {
    var nm = document.getElementById('szsi-name'), cd = document.getElementById('szsi-code');
    var go = document.getElementById('szsi-go');
    var name = (nm && nm.value || '').trim();
    var code = (cd && cd.value || '').trim();
    if (name.length < 3) { say('اكتب اسمك الأول واسم العيلة زي ما سجلت.'); return; }
    if (code.length < 4) { say('اكتب الكود اللي معاك كامل.'); return; }
    go.disabled = true;
    say('بنتأكد من الكود…', true);
    fetch(AUTH + '/check', {
      method: 'POST', mode: 'cors', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: name, code: code, device: devId(), fp: (window.__szFp ? window.__szFp() : ''), sig: (window.__szSig ? window.__szSig() : '') })
    }).then(function (r) { return r.json(); }).then(function (j) {
      go.disabled = false;
      if (!j || !j.ok) {
        var why = (j && j.reason) || 'net';
        if (why === 'nocode') say('الكود مش موجود. راجع الكود اللي معاك.');
        else if (why === 'noname') say('الاسم مش مطابق للكود. اكتب اسمك زي ما سجلت بيه بالظبط.');
        else if (why === 'devices') say('الكود ده متسجل على جهازين خلاص. لو محتاج جهاز تالت، كلم المسؤول يصفّر أجهزتك.');
        else if (why === 'blocked') say('وصولك للتطبيق مقفول. لو ده حصل بالغلط، كلم صاحب المعسكر.');
        else if (why === 'lock') { var w = Math.max(1, Math.ceil(Number(j.wait) || 60)); var wt = w > 90 ? Math.ceil(w / 60) + ' دقيقة' : w + ' ثانية'; say('محاولات كتير على الاسم ده. استنى ' + wt + ' وجرب تاني.'); }
        else say('مش قادر أوصل للسيرفر دلوقتي. اتأكد من النت وجرب تاني.');
        return;
      }
      var rec = { name: j.name || name, code: j.code || code, id: j.id || '', seq: 0, ts: Date.now() };
      save(MEMBER, rec);
      save(VISITOR, rec);
      say('أهلاً ' + rec.name + ' — دخلت على حسابك.', true);
      toast('تم الدخول · ' + rec.name, 3200);
      setTimeout(function () { try { location.reload(); } catch (e) {} }, 1100);
    }).catch(function () {
      go.disabled = false;
      say('مش قادر أوصل للسيرفر دلوقتي. اتأكد من النت وجرب تاني.');
    });
  }

  /* ---------- الكارت على الرئيسية ---------- */
  function card() {
    var c = document.getElementById('sz-signin-card');
    if (member()) { if (c && c.parentNode) c.parentNode.removeChild(c); return; }
    if (!c) {
      c = document.createElement('button');
      c.type = 'button';
      c.id = 'sz-signin-card';
      c.innerHTML = '<span class="si-ic">\u062f\u062e\u0648\u0644</span>' +
        '<span class="si-tx"><span class="si-t">ادخل بحسابك</span>' +
        '<span class="si-s">عندك كود؟ اكتبه وارجع تقدمك وخريطة المعسكر</span></span>' +
        '<span class="si-go">\u2039</span>';
      c.addEventListener('click', open);
    }
    var box = window.__szHomeBox ? window.__szHomeBox() : null;
    var host = box || document.getElementById('sz-secs');
    if (host && c.parentNode !== host) host.appendChild(c);
  }

  function boot() {
    injectCss();
    card();
    [700, 1500, 2800, 4500, 7000].forEach(function (ms) { setTimeout(card, ms); });
    setInterval(card, 2500);
    try {
      if (!member()) {
        var h = location.hash || '';
        if (h.indexOf('#szsignin') === 0) setTimeout(open, 900);
      }
    } catch (e) {}
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 200);
  else document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 200); });
})();
