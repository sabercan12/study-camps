/* Study Camps — عداد تنازلي لمواعيد الامتحانات
   كل التواريخ بتتقرا من assets/examdates.json وبس. مفيش تاريخ مكتوب هنا.
   المادة اللي تاريخها null بتظهر كـ«لسه مفيش تاريخ» ومش بيتخمّن لها حاجة. */
(function () {
  'use strict';
  if (window.__szCountdown) return;
  var DATA = 'assets/examdates.json';
  var CARD_ID = 'sz-exam-count';
  var TZ_OFFSET = 2; /* القاهرة UTC+2 */
  var data = null, timer = null;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function arNum(n) {
    var d = '٠١٢٣٤٥٦٧٨٩', s = String(n), o = '';
    for (var i = 0; i < s.length; i++) o += (d[s.charCodeAt(i) - 48] || s.charAt(i));
    return o;
  }
  function injectCSS() {
    if (document.getElementById('sz-exam-css')) return;
    var css = ''
      + '#sz-exam-count{background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:8px 10px;margin:0;direction:rtl;text-align:right;box-sizing:border-box;width:100%;line-height:1.3}'
      + '#sz-exam-count h3{margin:0 0 4px;font-size:13px;line-height:1.2;font-weight:800;color:#0f5132;display:flex;align-items:center;justify-content:space-between;gap:6px}'
      + '#sz-exam-count h3 span{font-size:11.5px;line-height:1.2;font-weight:600;color:#5c7a6c}'
      + '.sz-ex-row{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:5px 0;border-top:1px solid #eef3f0}'
      + '.sz-ex-row>div:first-child{flex:1;min-width:0}'
      + '.sz-ex-row:first-of-type{border-top:0}'
      + '.sz-ex-name{font-size:13px;line-height:1.25;font-weight:700;color:#173a2c;flex:1;min-width:0}'
      + '.sz-ex-when{font-size:11.5px;line-height:1.2;color:#6b8a7b;margin-top:1px}'
      + '.sz-ex-num{display:flex;align-items:baseline;gap:3px;flex:0 0 auto;white-space:nowrap}'
      + '.sz-ex-num b{font-size:16px;font-weight:800;color:#0f5132;line-height:1.05}'
      + '.sz-ex-num i{font-style:normal;font-size:11.5px;line-height:1.2;color:#5c7a6c}'
      + '.sz-ex-num b.is-close{color:#b3391f}'
      + '.sz-ex-foot{margin-top:5px;padding-top:4px;border-top:1px dashed #d9e6df;font-size:11.5px;line-height:1.25;color:#2c4a3d;font-weight:700}'
      + '.sz-ex-foot em{font-style:normal;color:#6b8a7b;font-weight:600;font-size:11px;line-height:1.2;display:block;margin-top:2px}'
      + '.sz-ex-none{font-size:11.5px;color:#6b8a7b;line-height:1.35}'
      + 'html[data-sz-theme="dark"] #sz-exam-count{background:#0f1d18;border-color:#1e3a30}'
      + 'html[data-sz-theme="dark"] #sz-exam-count h3{color:#8fe0b6}'
      + 'html[data-sz-theme="dark"] #sz-exam-count h3 span{color:#9db8ab}'
      + 'html[data-sz-theme="dark"] .sz-ex-row{border-top-color:#1b2b24}'
      + 'html[data-sz-theme="dark"] .sz-ex-name{color:#e2f3ea}'
      + 'html[data-sz-theme="dark"] .sz-ex-when{color:#9db8ab}'
      + 'html[data-sz-theme="dark"] .sz-ex-num b{color:#8fe0b6}'
      + 'html[data-sz-theme="dark"] .sz-ex-num b.is-close{color:#ff9d80}'
      + 'html[data-sz-theme="dark"] .sz-ex-num i{color:#9db8ab}'
      + 'html[data-sz-theme="dark"] .sz-ex-foot{color:#d6ece0;border-top-color:#1b2b24}'
      + 'html[data-sz-theme="dark"] .sz-ex-foot em{color:#9db8ab}'
      + 'html[data-sz-theme="dark"] .sz-ex-none{color:#9db8ab}';
    var st = document.createElement('style');
    st.id = 'sz-exam-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* التاريخ والتوقيت في التطبيق بتوقيت القاهرة، مش بتوقيت المتصفح */
  function examTime(e) {
    if (!e || !e.date) return null;
    var p = String(e.date).split('-');
    var t = String(e.time || '09:00').split(':');
    if (p.length !== 3) return null;
    var ms = Date.UTC(+p[0], +p[1] - 1, +p[2], (+t[0] || 0) - TZ_OFFSET, +t[1] || 0, 0, 0);
    return isNaN(ms) ? null : ms;
  }
  function split(ms) {
    var total = Math.max(0, ms);
    var days = Math.floor(total / 86400000);
    var hours = Math.floor((total % 86400000) / 3600000);
    var mins = Math.floor((total % 3600000) / 60000);
    return { d: days, h: hours, m: mins };
  }
  function dateLabel(e) {
    var p = String(e.date).split('-');
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var out = arNum(+p[2]) + ' ' + (months[+p[1] - 1] || '');
    if (e.time) {
      var t = String(e.time).split(':');
      var hh = +t[0], mm = t[1] || '00';
      var ampm = hh >= 12 ? 'م' : 'ص';
      var h12 = hh % 12; if (h12 === 0) h12 = 12;
      out += ' · ' + arNum(h12) + ':' + arNum(mm) + ' ' + ampm;
    }
    return out;
  }

  function render() {
    if (!data) return;
    var card = document.getElementById(CARD_ID);
    if (!card) return;
    var now = Date.now();
    var dated = (data.exams || []).filter(function (e) { return examTime(e); });
    dated.sort(function (a, b) { return examTime(a) - examTime(b); });
    var head = card.querySelector('h3');
    while (card.firstChild) card.removeChild(card.firstChild);
    card.appendChild(head || el('h3', null, 'الامتحانات'));
    var h = card.querySelector('h3');
    h.textContent = '';
    h.appendChild(document.createTextNode('الامتحانات الجاية'));
    var note = el('span', null, dated.length ? 'الامتحان الجاي' : 'لسه مفيش تواريخ');
    h.appendChild(note);

    if (!dated.length) {
      card.appendChild(el('div', 'sz-ex-none', 'مفيش مواعيد مضافة لحد دلوقتي. أول ما تنزل المواعيد هتظهر هنا لوحدها.'));
      return;
    }
    /* الامتحان الجاي بس هو اللي بيتعرض. أول ما يعدّي، اللي بعده بياخد مكانه لوحده. */
    var last = null;
    dated.forEach(function (e) { if (!last || examTime(e) > examTime(last)) last = e; });
    var next = null;
    for (var i = 0; i < dated.length; i++) {
      if (examTime(dated[i]) - now > 0) { next = dated[i]; break; }
    }
    if (!next) {
      card.appendChild(el('div', 'sz-ex-none', 'خلصت كل الامتحانات. ربنا يوفقك في النتيجة.'));
    } else {
      var msN = examTime(next) - now;
      var sN = split(msN);
      var row = el('div', 'sz-ex-row');
      var left = el('div');
      left.appendChild(el('div', 'sz-ex-name', next.title || next.key));
      left.appendChild(el('div', 'sz-ex-when', dateLabel(next)));
      row.appendChild(left);
      var num = el('div', 'sz-ex-num');
      var b = el('b', sN.d === 0 ? 'is-close' : '', arNum(sN.d));
      num.appendChild(b);
      num.appendChild(el('i', null, sN.d === 0 ? ('يوم · ' + arNum(sN.h) + ' ساعة') : 'يوم'));
      if (sN.d > 0 && sN.h > 0) num.appendChild(el('i', null, arNum(sN.h) + ' س'));
      row.appendChild(num);
      card.appendChild(row);
    }
    if (last && dated.length > 1) {
      var msL = examTime(last) - now;
      var sL = split(msL);
      var foot = el('div', 'sz-ex-foot');
      foot.appendChild(document.createTextNode(msL > 0
        ? ('باقي على آخر امتحان ' + arNum(sL.d) + ' يوم و' + arNum(sL.h) + ' ساعة')
        : 'آخر امتحان عدّى'));
      foot.appendChild(el('em', null, 'آخر امتحان: ' + (last.title || last.key) + ' · ' + dateLabel(last)));
      card.appendChild(foot);
    }
  }

  function mount() {
    injectCSS();
    if (document.getElementById(CARD_ID)) return true;
    var main = document.querySelector('main.file-card');
    if (!main) return false;
    var card = el('div');
    card.id = CARD_ID;
    card.appendChild(el('h3', null, 'الامتحانات الجاية'));
    /* تحت الهيرو على طول، وبعد كارت التثبيت لو ظاهر */
    var anchor = document.getElementById('sz-install-card') || main.querySelector('.cp-top');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    else main.insertBefore(card, main.firstChild);
    render();
    return true;
  }

  function load() {
    fetch(DATA + '?cb=' + Date.now(), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { data = j; mount(); render(); })
      .catch(function () { /* من غير نت أو الملف مش موجود: الكارت مايظهرش ومفيش أي رسالة خطأ */ });
  }

  function boot() {
    load();
    [1500, 4000, 8000].forEach(function (ms) { setTimeout(function () { if (data) mount(); }, ms); });
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (data) render(); }, 60000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && data) render();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__szCountdown = { reload: load, data: function () { return data; }, render: render };
})();
