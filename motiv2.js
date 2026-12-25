/* تقدمي ٢ — الدفعة التانية: صوت واهتزاز عند الخلاص، تهنئة من دكتور كنادي،
   خريطة تقدم لكل مادة، ملخص آخر اليوم، حيطة إنجازات، ثيمات بنقاط، شهادة مادة، ومؤقت مذاكرة أوتوماتيك.
   كله على الجهاز، من غير أي ملفات صوت: النغمة بتتولد من المتصفح نفسه وبتتقفل من هنا. */
(function () {
  'use strict';
  var KEY = 'sz.mot.v1';
  var SESS = 'sz.mot2.v1';
  var LEVEL_STEP = 100;

  var CSS = '' +
    '#sz-mot2-card{display:flex;align-items:center;gap:10px;width:100%;text-align:right;cursor:pointer;' +
      'background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:9px 10px;font:inherit;color:inherit;margin:0}' +
    'html[data-sz-theme="dark"] #sz-mot2-card{background:#13221c;border-color:#26453a;color:#e4f1e9}' +
    '#sz-mot2-card .n-ic{flex:0 0 auto;display:grid;place-items:center;min-width:46px;height:38px;border-radius:10px;background:#e6f4ec;color:#0f5132;font-size:11px;font-weight:800}' +
    'html[data-sz-theme="dark"] #sz-mot2-card .n-ic{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-mot2-card .n-t{display:block;font-size:13.5px;font-weight:800;line-height:1.6}' +
    '#sz-mot2-card .n-s{display:block;font-size:11.5px;color:#5b7b6f;line-height:1.7;margin-top:2px}' +
    'html[data-sz-theme="dark"] #sz-mot2-card .n-s{color:#9db6a9}' +
    '#sz-m2-wrap{position:fixed;inset:0;z-index:9997;display:none;background:rgba(4,12,9,.55)}' +
    '#sz-m2-wrap.is-on{display:block}' +
    '#sz-m2{position:absolute;inset:auto 0 0 0;max-height:90vh;overflow:auto;background:#f6fbf8;color:#12251d;border-radius:20px 20px 0 0;padding:14px 14px 24px}' +
    'html[data-sz-theme="dark"] #sz-m2{background:#0e1c16;color:#e4f1e9}' +
    '#sz-m2 .h{display:flex;align-items:center;gap:8px;margin-bottom:6px}' +
    '#sz-m2 .h strong{flex:1;font-size:15px}' +
    '#sz-m2 .x{border:0;background:#e6f0ea;color:#0f5132;width:32px;height:32px;border-radius:10px;font-size:16px}' +
    'html[data-sz-theme="dark"] #sz-m2 .x{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-m2 h3{font-size:13.5px;margin:16px 2px 7px}' +
    '#sz-m2 .sub{font-size:11.5px;color:#5b7b6f;line-height:1.9}' +
    'html[data-sz-theme="dark"] #sz-m2 .sub{color:#9db6a9}' +
    '#sz-m2 .map{margin:4px 0 10px}' +
    '#sz-m2 .map .dots{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}' +
    '#sz-m2 .map .dot{width:16px;height:16px;border-radius:50%;background:#e2ece6;border:1px solid #cfe0d6}' +
    'html[data-sz-theme="dark"] #sz-m2 .map .dot{background:#1a3028;border-color:#26453a}' +
    '#sz-m2 .map .dot.on{background:#1e7a50;border-color:#1e7a50}' +
    '#sz-m2 .map .dot.now{box-shadow:0 0 0 3px rgba(63,191,133,.30)}' +
    '#sz-m2 .row{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:7px 0;border-bottom:1px dashed rgba(127,127,127,.25)}' +
    '#sz-m2 .row b{font-weight:800}' +
    '#sz-m2 .th{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}' +
    '#sz-m2 .th button{border:1px solid #cfe5da;background:#fff;color:#0f5132;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:700}' +
    'html[data-sz-theme="dark"] #sz-m2 .th button{background:#13221c;border-color:#26453a;color:#cfe9dc}' +
    '#sz-m2 .th button.on{background:#1e7a50;color:#fff;border-color:#1e7a50}' +
    '#sz-m2 .th button[disabled]{opacity:.45}' +
    '#sz-m2 .cert{border:0;border-radius:12px;padding:10px 14px;font:inherit;font-weight:800;background:#1e7a50;color:#fff;margin-top:6px}' +
    '#sz-m2 .sw{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:7px 0}' +
    '#sz-m2 .sw input{width:18px;height:18px}' +
    '#sz-toast{position:fixed;left:50%;transform:translateX(-50%) translateY(20px);bottom:18px;z-index:10000;max-width:92vw;' +
      'background:#0f5132;color:#fff;border-radius:14px;padding:11px 14px;font-size:12.5px;font-weight:700;line-height:1.7;' +
      'box-shadow:0 14px 30px -14px rgba(0,0,0,.6);opacity:0;transition:opacity .25s ease, transform .25s ease;pointer-events:none;text-align:right;direction:rtl}' +
    '#sz-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}';

  var S = { sessStart: 0, lastPoll: 0 };

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function js(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function todayKey() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function get(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function injectCss() {
    if (document.getElementById('sz-m2-css')) return;
    var s = document.createElement('style'); s.id = 'sz-m2-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- نغمة قصيرة من المتصفح نفسه (مفيش ملف صوت) ---------- */
  function beep(ok) {
    var st = js(SESS, {});
    if (st.sound === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      S.ac = S.ac || new AC();
      var t = S.ac.currentTime;
      [0, 0.09].forEach(function (d, i) {
        var o = S.ac.createOscillator(), g = S.ac.createGain();
        o.type = 'sine';
        o.frequency.value = ok ? (660 + i * 220) : 420;
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.exponentialRampToValueAtTime(0.09, t + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
        o.connect(g); g.connect(S.ac.destination);
        o.start(t + d); o.stop(t + d + 0.18);
      });
    } catch (e) {}
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 14); } catch (e) {} }

  /* ---------- توست ---------- */
  function toast(msg, ms) {
    var t = document.getElementById('sz-toast');
    if (!t) { t = el('div', ''); t.id = 'sz-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(S.tt);
    S.tt = setTimeout(function () { t.classList.remove('on'); }, ms || 4200);
  }

  /* ---------- قراءة التقدم الحقيقي ---------- */
  function readProgress() {
    var lecKeys = [], q = 0;
    var dm = js('camps2.done.v1', {}) || {};
    Object.keys(dm).forEach(function (k) { if (/^L\d+-\d+$/.test(k)) lecKeys.push(k); });
    var qm = js('sz.qbank.done.v1', {}) || {};
    Object.keys(qm).forEach(function (k) { if (qm[k] === 1 || qm[k] === true) q++; });
    return { lec: lecKeys, lecN: lecKeys.length, q: q, xp: lecKeys.length * 10 + q * 2 };
  }

  /* ---------- المؤقت الأوتوماتيك ---------- */
  function tickSession() {
    var st = js(SESS, {}) || {};
    var day = todayKey();
    st.days = st.days || {};
    var d = st.days[day] || { sec: 0 };
    d.sec = (d.sec || 0) + 15;
    st.days[day] = d;
    st.total = (st.total || 0) + 15;
    save(SESS, st);
  }
  function fmtDur(sec) {
    var m = Math.floor(sec / 60);
    if (m < 60) return m + ' دقيقة';
    var h = Math.floor(m / 60), r = m % 60;
    return r ? (h + ' ساعة و' + r + ' دقيقة') : (h + ' ساعة');
  }

  /* ---------- مراقبة الخلاص: اهتزاز + نغمة + تهنئة ---------- */
  function watchDone() {
    var st = js(SESS, {}) || {};
    st.seen = st.seen || [];
    var p = readProgress();
    var seen = {};
    st.seen.forEach(function (k) { seen[k] = 1; });
    var fresh = p.lec.filter(function (k) { return !seen[k]; });
    if (fresh.length && st.seen.length >= 0) {
      buzz(16); beep(true);
      if (st.lastNote !== todayKey()) {
        st.lastNote = todayKey();
        toast('🎉 خلّصت محاضرة — دكتور كنادي بيقولك: استمر، ده الطريق الصح.', 4600);
      }
    }
    if (fresh.length) { st.seen = p.lec.slice(); save(SESS, st); }
  }

  /* ---------- ملخص آخر اليوم ---------- */
  function endOfDay() {
    var st = js(SESS, {}) || {};
    var p = readProgress();
    st.day = st.day || {};
    var day = todayKey();
    var rec = st.day[day] || { lec: 0, q: 0, shown: false };
    var grew = p.lecN > (rec.lec || 0) || p.q > (rec.q || 0);
    rec.lec = p.lecN; rec.q = p.q;
    st.day[day] = rec;
    save(SESS, st);
    var h = new Date().getHours();
    if (!rec.shown && h >= 18 && (rec.lec || rec.q)) {
      rec.shown = true; st.day[day] = rec; save(SESS, st);
      toast('ملخص النهاردة: خلّصت ' + rec.lec + ' محاضرة و' + rec.q + ' سؤال. تمام كده.', 5200);
    }
  }

  /* ---------- شارة جديدة / مستوى جديد ---------- */
  function celebrateNew() {
    var st = js(SESS, {}) || {};
    var p = readProgress();
    var lvl = Math.floor(p.xp / LEVEL_STEP) + 1;
    if (st.lvl == null) { st.lvl = lvl; save(SESS, st); return; }
    if (lvl > st.lvl) {
      st.lvl = lvl; save(SESS, st);
      buzz(20); beep(true);
      toast('⬆️ وصلت للمستوى ' + lvl + ' — دكتور كنادي: شغل ثابت، وده اللي بيفرق.', 5200);
    }
  }

  /* ---------- الثيمات ---------- */
  var THEMES = [
    { id: 'green', name: 'أخضر التطبيق', at: 0, bg: '#0b1712', ac: '#1e7a50', ac2: '#3fbf85' },
    { id: 'blue', name: 'أزرق ليلي', at: 150, bg: '#0a1520', ac: '#1b5e8a', ac2: '#4fb3e8' },
    { id: 'violet', name: 'بنفسجي', at: 400, bg: '#140f1f', ac: '#5b3d8a', ac2: '#a988e8' },
    { id: 'gold', name: 'ذهبي', at: 800, bg: '#161208', ac: '#8a6a1b', ac2: '#e8c15a' }
  ];
  function applyTheme() {
    var st = js(SESS, {}) || {};
    var t = THEMES.filter(function (x) { return x.id === st.theme; })[0] || THEMES[0];
    var dark = document.documentElement.getAttribute('data-sz-theme') === 'dark';
    var html = document.documentElement;
    html.setAttribute('data-sz-mot-theme', t.id);
    if (t.id === 'green') return;
    var id = 'sz-mot-theme-css';
    var s = document.getElementById(id);
    if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); }
    if (dark) {
      s.textContent = 'html[data-sz-mot-theme="' + t.id + '"] body,html[data-sz-mot-theme="' + t.id + '"] .sab-bg{background:' + t.bg + '!important}' +
        'html[data-sz-mot-theme="' + t.id + '"] .sz-prayer{background-image:linear-gradient(135deg,' + t.ac + ' 0%,' + t.ac2 + ' 100%)!important}' +
        'html[data-sz-mot-theme="' + t.id + '"] #sz-camps-btn,html[data-sz-mot-theme="' + t.id + '"] .sz-sec{background-image:linear-gradient(160deg,' + t.ac + ',' + t.bg + ')!important}';
    } else {
      s.textContent = 'html[data-sz-mot-theme="' + t.id + '"] .sz-prayer{background-image:linear-gradient(135deg,' + t.ac + ' 0%,' + t.ac2 + ' 100%)!important}' +
        'html[data-sz-mot-theme="' + t.id + '"] #sz-camps-btn{background:' + t.ac + '!important;color:#fff!important}';
    }
  }


  /* ---------- نقل التقدم بين موقع وموقع ---------- */
  var MOVE_KEYS = ['camps2.done.v1', 'sz.qbank.done.v1', 'camps3.streak.v1', 'camps3.plan.v1',
    'camps3.plan.share.v1', 'camps3.camps.v1', 'camps3.slots.v1', 'camps3.slot.v1',
    'camps3.lecq.v1', 'camps3.lecq.mist.v1', 'camps3.numseen.v1', 'camps3.notices.seen.v1',
    'camps3.progsync.v1', 'sz.mot.v1', 'sz.mot2.v1', 'sz.mot.exams.v1', 'sz.theme.v1', 'sz.font.v1'];
  function b64enc(str) { try { return btoa(unescape(encodeURIComponent(str))); } catch (e) { return ''; } }
  function arCount(n, one, two, many, bare) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + many;
    return n + ' ' + bare;
  }
  function b64dec(str) { try { return decodeURIComponent(escape(atob(str))); } catch (e) { return ''; } }
  function exportProgress() {
    var out = {};
    MOVE_KEYS.forEach(function (k) { var v = localStorage.getItem(k); if (v != null) out[k] = v; });
    return b64enc(JSON.stringify(out));
  }
  function importProgress(payload) {
    var obj = null;
    try { obj = JSON.parse(b64dec(payload) || '{}'); } catch (e) { obj = null; }
    if (!obj) return 0;
    var n = 0;
    MOVE_KEYS.forEach(function (k) {
      if (obj[k] != null) { try { localStorage.setItem(k, obj[k]); n++; } catch (e) {} }
    });
    return n;
  }

  /* ---------- الشهادة ---------- */
  function certificate(subName) {
    var c = document.createElement('canvas');
    c.width = 1080; c.height = 760;
    var x = c.getContext('2d');
    x.fillStyle = '#0f5132'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#0b3a24'; x.fillRect(28, 28, c.width - 56, c.height - 56);
    x.strokeStyle = '#3fbf85'; x.lineWidth = 4; x.strokeRect(46, 46, c.width - 92, c.height - 92);
    x.fillStyle = '#eafff3'; x.textAlign = 'center';
    x.font = '700 44px system-ui, sans-serif';
    x.fillText('شهادة إتمام مادة', c.width / 2, 190);
    x.font = '800 62px system-ui, sans-serif';
    x.fillStyle = '#8fe0b4';
    x.fillText(subName, c.width / 2, 300);
    x.font = '500 34px system-ui, sans-serif';
    x.fillStyle = '#cfe9dc';
    x.fillText('خلصت كل محاضرات المادة على تطبيق معسكرات المذاكرة', c.width / 2, 380);
    x.font = '700 30px system-ui, sans-serif';
    x.fillStyle = '#ffd08a';
    var d = new Date();
    var ds = d.getDate() + ' / ' + (d.getMonth() + 1) + ' / ' + d.getFullYear();
    x.fillText(ds, c.width / 2, 470);
    x.font = '700 28px system-ui, sans-serif';
    x.fillStyle = '#9db6a9';
    x.fillText('Study Zone · معسكرات المذاكرة', c.width / 2, 620);
    return c.toDataURL('image/png');
  }

  /* ---------- الواجهة ---------- */
  function renderCard() {
    var host = document.getElementById('sz-home-cards');
    if (!host || document.getElementById('sz-mot2-card')) return;
    injectCss();
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'sz-mot2-card';
    b.innerHTML = '<span class="n-ic">خريطة</span><span style="flex:1"><span class="n-t">خريطة تقدمي ومكافآتي</span>' +
      '<span class="n-s">خريطتك في كل مادة، إنجازاتك، شهادة المادة، والثيمات اللي فتحتها</span></span>' +
      '<span style="color:#7d9a8f;font-size:14px;line-height:1">‹</span>';
    b.onclick = openSheet;
    var closing = host.parentElement ? host.parentElement.querySelector('.file-closing') : null;
    if (closing && closing.parentElement === host.parentElement) host.parentElement.insertBefore(b, closing);
    else host.appendChild(b);
  }

  function openSheet() {
    injectCss();
    var wrap = document.getElementById('sz-m2-wrap');
    if (!wrap) {
      wrap = el('div', ''); wrap.id = 'sz-m2-wrap';
      var sheet = el('div', ''); sheet.id = 'sz-m2';
      var h = el('div', 'h');
      h.appendChild(el('strong', null, 'خريطة تقدمي ومكافآتي'));
      var x = el('button', 'x', '×'); x.type = 'button';
      x.onclick = function () { wrap.classList.remove('is-on'); };
      h.appendChild(x); sheet.appendChild(h);
      var body = el('div', ''); body.id = 'm2-body';
      sheet.appendChild(body);
      wrap.appendChild(sheet);
      wrap.onclick = function (e) { if (e.target === wrap) wrap.classList.remove('is-on'); };
      document.body.appendChild(wrap);
    }
    wrap.classList.add('is-on');
    renderSheet();
  }

  function renderSheet() {
    var body = document.getElementById('m2-body');
    if (!body) return;
    body.innerHTML = '';
    var p = readProgress();
    var st = js(SESS, {}) || {};
    var lvl = Math.floor(p.xp / LEVEL_STEP) + 1;

    /* المؤقت */
    var d = (st.days || {})[todayKey()] || { sec: 0 };
    var r1 = el('div', 'row');
    r1.appendChild(el('b', null, '⏱️ وقت النهاردة في التطبيق'));
    r1.appendChild(el('span', null, fmtDur(d.sec || 0)));
    body.appendChild(r1);
    var r2 = el('div', 'row');
    r2.appendChild(el('b', null, 'الإجمالي'));
    r2.appendChild(el('span', null, fmtDur(st.total || 0)));
    body.appendChild(r2);
    body.appendChild(el('div', 'sub', 'المؤقت بيمشي لوحده طول ما التطبيق مفتوح، من غير ما تدوس على حاجة.'));

    /* الصوت */
    var sw = el('label', 'sw');
    var cb = document.createElement('input'); cb.type = 'checkbox';
    cb.checked = st.sound !== false;
    cb.onchange = function () { var s2 = js(SESS, {}) || {}; s2.sound = cb.checked; save(SESS, s2); if (cb.checked) beep(true); };
    sw.appendChild(cb);
    sw.appendChild(document.createTextNode('نغمة قصيرة عند خلاص محاضرة (الاهتزاز شغال دايمًا لو الجهاز بيدعمه)'));
    body.appendChild(sw);

    /* خريطة التقدم */
    body.appendChild(el('h3', null, 'خريطتك في كل مادة'));
    get('assets/summaries.json').then(function (sum) {
      var subs = (sum && sum.subjects) || [];
      var keyFn = window.__szSumKey, doneFn = window.__szLecDone;
      var doneTitles = [];
      subs.forEach(function (s) {
        var items = s.items || [];
        if (!items.length) return;
        var doneN = 0, nodes = [];
        items.forEach(function (it, i) {
          var k = '', dn = false;
          try { k = keyFn ? (keyFn(s.id, i) || '') : ''; } catch (e) { k = ''; }
          try { dn = !!(k && doneFn && doneFn(k)); } catch (e) { dn = false; }
          if (dn) doneN++;
          nodes.push(dn);
        });
        if (items.length && doneN >= items.length) doneTitles.push(s.name);
        var m = el('div', 'map');
        var head = el('div', 'row');
        head.appendChild(el('b', null, s.name));
        head.appendChild(el('span', null, doneN + '/' + items.length + (doneN >= items.length ? ' ✓' : '')));
        m.appendChild(head);
        var dots = el('div', 'dots');
        nodes.forEach(function (on, i) {
          var dot = el('span', 'dot' + (on ? ' on' : '') + (!on && i === doneN ? ' now' : ''));
          dots.appendChild(dot);
        });
        m.appendChild(dots);
        body.appendChild(m);
        if (doneN >= items.length) {
          var btn = el('button', 'cert', '🎓 نزّل شهادة «' + s.name + '»');
          btn.type = 'button';
          btn.onclick = function () {
            var url = certificate(s.name);
            var a = document.createElement('a');
            a.href = url; a.download = 'شهادة-' + s.id + '.png';
            document.body.appendChild(a); a.click(); a.remove();
            toast('الشهادة نزلت على جهازك.', 3200);
          };
          body.appendChild(btn);
        }
      });

      /* الامتحانات: علّم اللي خلصته */
      body.appendChild(el('h3', null, 'امتحانات خلصتها'));
      body.appendChild(el('div', 'sub', 'علّم الامتحان اللي خلصته، ولو دُست بالغلط ارجع شيل العلامة. كل امتحان = 25 نقطة.'));
      get('assets/exams.json').then(function (ex) {
        var subs = (ex && ex.subjects) || [];
        var m = js('sz.mot.exams.v1', {}) || {};
        subs.forEach(function (s2) {
          var exs = s2.exams || [];
          if (!exs.length) return;
          var wrap = el('div', 'map');
          var head = el('div', 'row');
          head.appendChild(el('b', null, s2.name || s2.subject));
          head.appendChild(el('span', null, exs.length + ' امتحان'));
          wrap.appendChild(head);
          var chips = el('div', 'th');
          exs.forEach(function (x) {
            var k = (s2.subject || s2.name) + '|' + x.n;
            var b = el('button', m[k] ? 'on' : '', (m[k] ? '✓ ' : '') + (x.title || ('امتحان ' + x.n)));
            b.type = 'button';
            b.onclick = function () {
              var mm = js('sz.mot.exams.v1', {}) || {};
              if (mm[k]) { delete mm[k]; toast('شيلت علامة الامتحان.', 2200); }
              else { mm[k] = 1; buzz(18); beep(true); toast('✅ امتحان خلصته — 25 نقطة زيادة.', 3200); }
              save('sz.mot.exams.v1', mm);
              renderSheet();
              var card = document.getElementById('sz-mot-card');
              if (card) card.remove();  /* motiv.js بيرجّعها بأرقام محدثة */
            };
            chips.appendChild(b);
          });
          wrap.appendChild(chips);
          body.appendChild(wrap);
        });
      });

      /* حيطة الإنجازات */
      body.appendChild(el('h3', null, 'حيطة إنجازاتك'));
      var wall = el('div', 'sub');
      var lines = [];
      lines.push('محاضرات خلصتها: ' + p.lecN);
      lines.push('أسئلة محلولة: ' + p.q);
      lines.push('نقاطك: ' + p.xp + ' (مستوى ' + lvl + ')');
      if (doneTitles.length) lines.push('مواد خلصتها: ' + doneTitles.join('، '));
      var days = Object.keys(st.days || {}).length;
      if (days) lines.push('أيام فيها نشاط: ' + days);
      wall.textContent = lines.join(' · ');
      body.appendChild(wall);
      body.appendChild(el('div', 'sub', 'الحيطة بتتفتح لوحدها مرة واحدة كل يوم أول ما تفتح التطبيق.'));

      /* الثيمات */
      body.appendChild(el('h3', null, 'ثيمات بنقاطك'));
      var th = el('div', 'th');
      THEMES.forEach(function (t) {
        var b = el('button', '', t.name + (t.at ? (' · ' + t.at + ' نقطة') : ' · مفتوح'));
        b.type = 'button';
        var open = p.xp >= t.at;
        if (!open) b.setAttribute('disabled', 'disabled');
        if ((st.theme || 'green') === t.id) b.className = 'on';
        b.onclick = function () {
          var s2 = js(SESS, {}) || {}; s2.theme = t.id; save(SESS, s2);
          applyTheme(); renderSheet();
          toast('الثيم اتغير لـ ' + t.name + '.', 2600);
        };
        th.appendChild(b);
      });
      body.appendChild(th);
      body.appendChild(el('div', 'sub', 'الثيم بيغيّر لون الخلفية والكروت الأساسية، والنقاط اللي فتحته بتفضل معاك.'));

      /* رجّع تقدمي من حسابي على السيرفر */
      body.appendChild(el('h3', null, 'رجّع تقدمي من حسابي'));
      body.appendChild(el('div', 'sub', 'لو الجهاز ده جديد، السيرفر عنده ملخص تقدمك اللي اتبعت من جهازك القديم. تقدر ترجّعه هنا.'));
      var rs = el('button', 'cert', '⬇️ رجّع تقدمي من حسابي');
      rs.type = 'button';
      rs.onclick = function () {
        var mem = null;
        try { mem = JSON.parse(localStorage.getItem('camps3.member.v1') || 'null') || JSON.parse(localStorage.getItem('camps3.visitor.v1') || 'null'); } catch (e) { mem = null; }
        var code = mem && mem.code;
        if (!code) { toast('سجّل دخولك بكودك الأول، وبعدها ارجع للزرار ده.', 4600); return; }
        rs.disabled = true;
        fetch('https://camps-auth.sabercamps-auth.workers.dev/progof', {
          method: 'POST', mode: 'cors', cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code })
        }).then(function (r) { return r.json(); }).then(function (j) {
          rs.disabled = false;
          if (!j || !j.ok) { toast('الكود مش متطابق مع حساب على السيرفر.', 4200); return; }
          var p2 = j.prog;
          if (!p2) { toast('مفيش تقدم محفوظ على الحساب ده لحد دلوقتي.', 4200); return; }
          var done = js('camps2.done.v1', {}) || {}, added = 0;
          (p2.done || []).forEach(function (k) { if (k && !done[k]) { done[k] = 1; added++; } });
          save('camps2.done.v1', done);
          var qbn = parseInt(p2.qb, 10) || 0;
          var curQ = parseInt(js('sz.mot.qbrest.v1', 0), 10) || 0;
          if (qbn > curQ) save('sz.mot.qbrest.v1', qbn);
          var campName = p2.a || (p2.c && p2.c[0] && p2.c[0][0]) || '';
          var qUp = qbn > curQ;
          if (!added && !qUp) {
            toast('✅ تقدمك على الجهاز ده كامل أصلاً، مفيش حاجة ناقصة ترجعها' + (campName ? ' · المعسكر: ' + campName : '') + '.', 6000);
            var card0 = document.getElementById('sz-mot-card');
            if (card0) card0.remove();
            renderSheet();
            return;
          }
          var lines = 'رجّعنا من حسابك: ' + arCount(added, 'محاضرة واحدة', 'محاضرتين', 'محاضرات', 'محاضرة') + ' و' + arCount(Math.max(qbn, curQ), 'سؤال واحد', 'سؤالين', 'أسئلة', 'سؤال');
          if (campName) lines += ' · المعسكر: ' + campName;
          toast('✅ ' + lines + '. اللي مش بيرجع: تفاصيل أسئلة البنك بالاسم، والسلسلة، وعلامات المعسكر.', 7000);
          var card = document.getElementById('sz-mot-card');
          if (card) card.remove();
          renderSheet();
        }).catch(function () { rs.disabled = false; toast('مش قادر أوصل للسيرفر دلوقتي. جرّب والنت شغال.', 4000); });
      };
      body.appendChild(rs);

      /* نقل التقدم لموقع تاني */
      body.appendChild(el('h3', null, 'نقل تقدمي'));
      body.appendChild(el('div', 'sub', 'التقدم محفوظ في المتصفح لوحده لكل موقع. لو فتحت التطبيق من العنوان القديم (الميرور)، اضغط هنا وأنقله معاك للعنوان الرسمي في ثانية.'));
      var mv = el('button', 'cert', '↗️ انقل تقدمي للعنوان التاني');
      mv.type = 'button';
      mv.onclick = function () {
        var payload = exportProgress();
        var target = 'https://sabercan12.github.io/study-camps/#szimport=' + payload;
        try { window.open(target, '_blank'); } catch (e) { location.href = target; }
        toast('فتحت العنوان التاني وجايب معايا تقدمك. استنى ثانية وهيتحفظ هناك.', 4200);
      };
      body.appendChild(mv);
    });
  }

  /* ---------- أول فتحة في اليوم: حيطة الإنجازات ---------- */
  function onceADay() {
    var st = js(SESS, {}) || {};
    var day = todayKey();
    if (st.wallDay === day) return;
    st.wallDay = day; save(SESS, st);
    setTimeout(function () {
      var p = readProgress();
      if (!p.lecN && !p.q) return;
      toast('حيطة إنجازاتك: ' + p.lecN + ' محاضرة و' + p.q + ' سؤال لحد دلوقتي · ' + p.xp + ' نقطة.', 5200);
    }, 2600);
  }

  function boot() {
    injectCss();
    /* لو جاي من زر النقل: نستقبل التقدم ونمسح الأثر من العنوان */
    try {
      var h = location.hash || '';
      if (h.indexOf('#szimport=') === 0) {
        var n = importProgress(h.slice(10));
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
        if (n) setTimeout(function () { toast('✅ وصل تقدمك على العنوان ده (' + n + ' حاجة).', 5000); }, 1200);
      }
    } catch (e) {}
    renderCard();
    var mo = new MutationObserver(function () { renderCard(); applyTheme(); });
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sz-theme'] });
    applyTheme();
    setInterval(tickSession, 15000);
    setTimeout(function () { watchDone(); celebrateNew(); endOfDay(); onceADay(); }, 3500);
    setInterval(function () { watchDone(); celebrateNew(); endOfDay(); }, 20000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
