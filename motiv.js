/* تقدمي — سبع حاجات تحفيزية كلها من بياناتك الحقيقية على الجهاز ده:
   XP ومستويات، شارات، سلسلة أيام، شريط تقدم لكل مادة، لقب لكل مادة خلصتها،
   النهاردة مقابل أمس (لك لوحدك)، وعدّاد نقاط لمكافأة بتحددها بنفسك.
   مفيش موسيقى، مفيش حظ، مفيش مقارنة بحد تاني، ومفيش أي لمسة على الترتيب العام. */
(function () {
  'use strict';
  var KEY = 'sz.mot.v1';
  var XP_LEC = 10, XP_Q = 2, XP_EXAM = 25, LEVEL_STEP = 100;

  var CSS = '' +
    '#sz-mot-card{display:flex;flex-direction:column;gap:8px;width:100%;text-align:right;cursor:pointer;' +
      'background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:10px;font:inherit;color:inherit;margin:0}' +
    'html[data-sz-theme="dark"] #sz-mot-card{background:#13221c;border-color:#26453a;color:#e4f1e9}' +
    '#sz-mot-card .m-top{display:flex;align-items:center;gap:9px}' +
    '#sz-mot-card .m-lv{flex:0 0 auto;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;' +
      'background:linear-gradient(160deg,#1e7a50,#0f5132);color:#fff;font-weight:800;font-size:12px;line-height:1.1;text-align:center}' +
    '#sz-mot-card .m-name{flex:1;font-size:13.5px;font-weight:800}' +
    '#sz-mot-card .m-sub{display:block;font-size:11.5px;font-weight:600;color:#5b7b6f;margin-top:2px}' +
    'html[data-sz-theme="dark"] #sz-mot-card .m-sub{color:#9db6a9}' +
    '#sz-mot-card .m-fire{flex:0 0 auto;font-size:11.5px;font-weight:800;color:#0f5132;background:#e6f4ec;border-radius:9px;padding:4px 8px}' +
    'html[data-sz-theme="dark"] #sz-mot-card .m-fire{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-mot-card .m-bar,#sz-mot .m-bar{height:7px;border-radius:99px;background:#e6efe9;overflow:hidden}' +
    'html[data-sz-theme="dark"] #sz-mot-card .m-bar,html[data-sz-theme="dark"] #sz-mot .m-bar{background:#1a3028}' +
    '#sz-mot-card .m-bar i,#sz-mot .m-bar i{display:block;height:100%;background:linear-gradient(90deg,#1e7a50,#3fbf85);border-radius:99px}' +
    '#sz-mot-card .m-chips{display:flex;flex-wrap:wrap;gap:5px}' +
    '#sz-mot-card .m-chip{font-size:10.5px;font-weight:800;border-radius:99px;padding:3px 8px;background:#eef7f1;color:#0f5132}' +
    'html[data-sz-theme="dark"] #sz-mot-card .m-chip{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-mot-card .m-chip.gold{background:#fdf3d8;color:#7a5312}' +
    'html[data-sz-theme="dark"] #sz-mot-card .m-chip.gold{background:#33280f;color:#ffd08a}' +
    '#sz-mot-wrap{position:fixed;inset:0;z-index:9998;display:none;background:rgba(4,12,9,.55)}' +
    '#sz-mot-wrap.is-on{display:block}' +
    '#sz-mot{position:absolute;inset:auto 0 0 0;max-height:90vh;overflow:auto;background:#f6fbf8;color:#12251d;' +
      'border-radius:20px 20px 0 0;padding:14px 14px 24px}' +
    'html[data-sz-theme="dark"] #sz-mot{background:#0e1c16;color:#e4f1e9}' +
    '#sz-mot h3{font-size:14px;margin:14px 2px 7px}' +
    '#sz-mot .mo-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}' +
    '#sz-mot .mo-h strong{flex:1;font-size:15px}' +
    '#sz-mot .mo-x{border:0;background:#e6f0ea;color:#0f5132;width:32px;height:32px;border-radius:10px;font-size:16px}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-x{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-mot .mo-row{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:7px 0;border-bottom:1px dashed rgba(127,127,127,.25)}' +
    '#sz-mot .mo-row b{font-weight:800}' +
    '#sz-mot .mo-badge{display:inline-block;font-size:11px;font-weight:800;border-radius:9px;padding:4px 9px;margin:0 0 5px 5px;background:#eef7f1;color:#0f5132}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-badge{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-mot .mo-badge.off{opacity:.42}' +
    '#sz-mot .mo-sub{font-size:11.5px;color:#5b7b6f;line-height:1.9}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-sub{color:#9db6a9}' +
    '#sz-mot .mo-goal{display:flex;gap:6px;margin-top:6px}' +
    '#sz-mot .mo-goal input{border:1px solid #cfe5da;border-radius:10px;padding:8px;font:inherit;background:#fff;color:#12251d;min-width:0}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-goal input{background:#13221c;border-color:#26453a;color:#e4f1e9}' +
    '#sz-mot .mo-goal input.num{width:78px}' +
    '#sz-mot .mo-goal button{border:0;border-radius:10px;padding:8px 12px;font:inherit;font-weight:800;background:#1e7a50;color:#fff}' +
    '#sz-mot .mo-celebrate{background:#eef7f1;border:1px solid #cfe5da;border-radius:12px;padding:10px;font-size:12.5px;font-weight:700;color:#0f5132;margin-top:8px}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-celebrate{background:#14301f;border-color:#2a5c3f;color:#a9f0c9}' +
    '#sz-mot .mo-locked{font-size:11.5px;color:#5b7b6f;margin-top:4px}' +
    'html[data-sz-theme="dark"] #sz-mot .mo-locked{color:#9db6a9}';

  var state = { sum: null, qb: null, done: null };

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function js(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function todayKey() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.toISOString().slice(0, 10); }
  }
  function injectCss() {
    if (document.getElementById('sz-mot-css')) return;
    var s = document.createElement('style'); s.id = 'sz-mot-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function get(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  function compute() {
    var d = state;
    var subs = (d.sum && d.sum.subjects) || [];
    var lecDone = 0, qDone = 0, per = [], titles = [], doneKeys = [];
    var keyFn = window.__szSumKey, doneFn = window.__szLecDone;
    subs.forEach(function (s) {
      var items = (s.items || []), doneN = 0;
      items.forEach(function (it, i) {
        var k = '', dn = false;
        try { k = keyFn ? (keyFn(s.id, i) || '') : ''; } catch (e) { k = ''; }
        try { dn = !!(k && doneFn && doneFn(k)); } catch (e) { dn = false; }
        if (dn) { doneN++; lecDone++; doneKeys.push(k || (s.id + ':' + i)); }
      });
      per.push({ id: s.id, name: s.name, done: doneN, total: items.length, complete: items.length > 0 && doneN >= items.length });
      if (items.length > 0 && doneN >= items.length) titles.push(s.name);
    });
    var qm = js('sz.qbank.done.v1', {}) || {};
    Object.keys(qm).forEach(function (k) { if (qm[k] === 1 || qm[k] === true) qDone++; });
    var qRest = parseInt(js('sz.mot.qbrest.v1', 0), 10) || 0;   /* عدد أسئلة رجع من الحساب */
    if (qRest > qDone) qDone = qRest;
    var exDone = 0;
    try { var em = JSON.parse(localStorage.getItem('sz.mot.exams.v1') || '{}') || {}; exDone = Object.keys(em).filter(function (k) { return em[k]; }).length; } catch (e) { exDone = 0; }
    var xp = lecDone * XP_LEC + qDone * XP_Q + exDone * XP_EXAM;
    var level = Math.floor(xp / LEVEL_STEP) + 1;
    var inLevel = xp % LEVEL_STEP;
    var streakDays = js('camps3.streak.v1', []) || [];
    if (!Array.isArray(streakDays)) streakDays = [];
    var set = {};
    streakDays.forEach(function (k) { set[k] = 1; });
    function shift(k, n) { var t = new Date(k + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
    var cur = 0, day = set[todayKey()] ? todayKey() : shift(todayKey(), -1);
    while (set[day]) { cur++; day = shift(day, -1); }
    var best = 0, run = 0, sorted = Object.keys(set).sort();
    for (var i = 0; i < sorted.length; i++) {
      if (i && sorted[i] === shift(sorted[i - 1], 1)) run++; else run = 1;
      if (run > best) best = run;
    }
    return { xp: xp, level: level, inLevel: inLevel, lec: lecDone, q: qDone, ex: exDone, per: per,
      titles: titles, streak: cur, best: best, doneKeys: doneKeys, qm: qm, subs: subs.length };
  }

  function badges(c) {
    var out = [
      { id: 'l10', name: 'أول 10 محاضرات', on: c.lec >= 10, need: '10 محاضرات' },
      { id: 'l30', name: '30 محاضرة', on: c.lec >= 30, need: '30 محاضرة' },
      { id: 'q50', name: '50 سؤال محلول', on: c.q >= 50, need: '50 سؤال' },
      { id: 'q150', name: '150 سؤال محلول', on: c.q >= 150, need: '150 سؤال' },
      { id: 's3', name: '3 أيام ورا بعض', on: c.best >= 3, need: '3 أيام متصلة' },
      { id: 's7', name: 'أسبوع كامل', on: c.best >= 7, need: '7 أيام متصلة' },
      { id: 'sub', name: 'مادة كاملة', on: c.titles.length >= 1, need: 'تخلّص مادة كاملة' }
    ];
    return out;
  }

  function renderCard() {
    var host = document.getElementById('sz-home-cards');
    if (!host) return;
    var card = document.getElementById('sz-mot-card');
    if (!card) {
      injectCss();
      card = document.createElement('button');
      card.type = 'button'; card.id = 'sz-mot-card';
      card.onclick = openSheet;
      var closing = host.parentElement ? host.parentElement.querySelector('.file-closing') : null;
      if (closing && closing.parentElement === host.parentElement) host.parentElement.insertBefore(card, closing);
      else host.appendChild(card);
    }
    var c = compute();
    var bg = badges(c).filter(function (b) { return b.on; });
    var next = LEVEL_STEP - c.inLevel;
    card.innerHTML = '';
    var top = el('div', 'm-top');
    var lv = el('div', 'm-lv'); lv.innerHTML = 'مستوى<br>' + c.level;
    top.appendChild(lv);
    var nm = el('div', 'm-name', 'تقدمي');
    nm.appendChild(el('span', 'm-sub', c.xp + ' نقطة · فاضل ' + next + ' للمستوى ' + (c.level + 1)));
    top.appendChild(nm);
    top.appendChild(el('span', 'm-fire', '🔥 ' + c.streak + (c.streak === 1 ? ' يوم' : ' أيام')));
    card.appendChild(top);
    var bar = el('div', 'm-bar'); var fill = el('i'); fill.style.width = Math.round(c.inLevel / LEVEL_STEP * 100) + '%'; bar.appendChild(fill);
    card.appendChild(bar);
    var chips = el('div', 'm-chips');
    var first = c.per.filter(function (p) { return p.total > 0; }).sort(function (a, b) { return (b.done / b.total) - (a.done / a.total); })[0];
    if (first) {
      var pct = Math.round(first.done / first.total * 100);
      chips.appendChild(el('span', 'm-chip', first.name + ' ' + pct + '%'));
      var b2 = el('div', 'm-bar'); var f2 = el('i'); f2.style.width = pct + '%'; b2.appendChild(f2);
      card.appendChild(b2);
    }
    if (bg.length) chips.appendChild(el('span', 'm-chip gold', '🏅 ' + bg[0].name + (bg.length > 1 ? ' +' + (bg.length - 1) : '')));
    if (c.titles.length) chips.appendChild(el('span', 'm-chip gold', '«خلصت ' + c.titles[0] + '»'));
    card.appendChild(chips);
    return c;
  }

  function openSheet() {
    injectCss();
    var wrap = document.getElementById('sz-mot-wrap');
    if (!wrap) {
      wrap = el('div', ''); wrap.id = 'sz-mot-wrap';
      var sheet = el('div', ''); sheet.id = 'sz-mot';
      var head = el('div', 'mo-h');
      head.appendChild(el('strong', null, 'تقدمي'));
      var x = el('button', 'mo-x', '×'); x.type = 'button';
      x.onclick = function () { wrap.classList.remove('is-on'); };
      head.appendChild(x); sheet.appendChild(head);
      var body = el('div', ''); body.id = 'mo-body';
      sheet.appendChild(body);
      wrap.appendChild(sheet);
      wrap.onclick = function (e) { if (e.target === wrap) wrap.classList.remove('is-on'); };
      document.body.appendChild(wrap);
    }
    wrap.classList.add('is-on');
    renderSheet();
  }

  function renderSheet() {
    var body = document.getElementById('mo-body');
    if (!body) return;
    body.innerHTML = '';
    var c = compute();
    var st = js(KEY, {}) || {};
    var today = todayKey(), yest = (function (k) { var t = new Date(k + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); })(today);

    /* سجل الأرقام كل يوم عشان «النهاردة مقابل أمس» */
    st.days = st.days || {};
    var rec = st.days[today] || { lec: 0, q: 0 };
    rec.lec = Math.max(rec.lec || 0, c.lec);
    rec.q = Math.max(rec.q || 0, c.q);
    st.days[today] = rec;
    save(st);

    var xp = el('div', 'mo-row');
    xp.appendChild(el('b', null, 'المستوى ' + c.level));
    xp.appendChild(el('span', null, c.xp + ' نقطة · فاضل ' + (LEVEL_STEP - c.inLevel) + ' للمستوى ' + (c.level + 1)));
    body.appendChild(xp);
    var l1 = el('div', 'mo-row');
    l1.appendChild(el('b', null, 'محاضرات خلصتها'));
    l1.appendChild(el('span', null, c.lec + ' محاضرة · ' + c.q + ' سؤال محلول · ' + (c.ex || 0) + ' امتحان'));
    body.appendChild(l1);

    body.appendChild(el('h3', null, 'الشارات'));
    badges(c).forEach(function (b) {
      var s = el('span', 'mo-badge' + (b.on ? '' : ' off'), (b.on ? '🏅 ' : '🔒 ') + b.name);
      body.appendChild(s);
    });
    body.appendChild(el('div', 'mo-sub', 'الشارات بتتفتح من شغلك الحقيقي بس، مش من الوقت اللي التطبيق فاتح.'));

    body.appendChild(el('h3', null, 'سلسلة الأيام'));
    var s1 = el('div', 'mo-row');
    s1.appendChild(el('b', null, '🔥 ' + c.streak + (c.streak === 1 ? ' يوم' : ' أيام') + ' ورا بعض'));
    s1.appendChild(el('span', null, 'أطول سلسلة ليك: ' + Math.max(c.best, (js(KEY, {}) || {}).best || 0) + ' يوم'));
    body.appendChild(s1);
    var bestSeen = st.best || 0;
    if (c.streak > bestSeen) {
      st.best = c.streak; save(st);
      if (bestSeen > 0 && c.streak >= 3 && st.cheer !== today) {
        st.cheer = today; save(st);
        body.appendChild(el('div', 'mo-celebrate', '🎉 كسرت رقمك: ' + c.streak + ' أيام ورا بعض — أطول سلسلة عملتها لحد دلوقتي.'));
      }
    } else if (c.streak === 0) {
      body.appendChild(el('div', 'mo-sub', 'لسه مفيش يوم متسجل. أول ما تخلّص حاجة النهاردة السلسلة تبدأ.'));
    }

    body.appendChild(el('h3', null, 'المواد'));
    c.per.forEach(function (p) {
      if (!p.total) return;
      var row = el('div', '');
      var t = el('div', 'mo-row');
      t.appendChild(el('b', null, p.name));
      t.appendChild(el('span', null, p.done + '/' + p.total + (p.complete ? ' ✓' : '')));
      row.appendChild(t);
      var bar = el('div', 'm-bar'); var f = el('i'); f.style.width = Math.round(p.done / p.total * 100) + '%'; bar.appendChild(f);
      row.appendChild(bar);
      body.appendChild(row);
    });

    if (c.titles.length) {
      body.appendChild(el('h3', null, 'ألقابك'));
      c.titles.forEach(function (n) { body.appendChild(el('span', 'mo-badge', '«خلصت ' + n + '»')); });
    }

    body.appendChild(el('h3', null, 'النهاردة مقابل أمس'));
    var y = st.days[yest];
    var dRow = el('div', 'mo-row');
    dRow.appendChild(el('b', null, 'النهاردة'));
    dRow.appendChild(el('span', null, c.lec + ' محاضرة · ' + c.q + ' سؤال'));
    body.appendChild(dRow);
    var yRow = el('div', 'mo-row');
    yRow.appendChild(el('b', null, 'أمس'));
    yRow.appendChild(el('span', null, y ? (y.lec + ' محاضرة · ' + y.q + ' سؤال') : 'لسه مفيش رقم متسجل لأمس'));
    body.appendChild(yRow);
    body.appendChild(el('div', 'mo-sub', 'ده مقارنة مع نفسك بس. مفيش أي مقارنة بحد تاني في التطبيق.'));

    body.appendChild(el('h3', null, 'نقاط لمكافأة تختارها'));
    st.goal = st.goal || { name: '', at: 100 };
    var gRow = el('div', 'mo-row');
    gRow.appendChild(el('b', null, st.goal.name ? ('«' + st.goal.name + '»') : 'لسه مفيش مكافأة محددة'));
    gRow.appendChild(el('span', null, c.xp + ' / ' + st.goal.at + ' نقطة'));
    body.appendChild(gRow);
    var gBar = el('div', 'm-bar'); var gf = el('i');
    gf.style.width = Math.min(100, Math.round(c.xp / Math.max(1, st.goal.at) * 100)) + '%';
    gBar.appendChild(gf); body.appendChild(gBar);
    if (st.goal.name && c.xp >= st.goal.at) body.appendChild(el('div', 'mo-celebrate', '🎁 وصلت لمكافأتك: ' + st.goal.name + '. خدها، وحدد اللي بعدها.'));
    var form = el('div', 'mo-goal');
    var nameIn = el('input', ''); nameIn.placeholder = 'اسم المكافأة'; nameIn.value = st.goal.name || '';
    var numIn = el('input', 'num'); numIn.type = 'number'; numIn.min = '10'; numIn.value = st.goal.at;
    var btn = el('button', null, 'احفظ'); btn.type = 'button';
    btn.onclick = function () {
      var nm = (nameIn.value || '').trim();
      var at = parseInt(numIn.value, 10);
      if (!nm) return;
      st.goal = { name: nm, at: (at && at > 0) ? Math.min(100000, at) : 100 };
      save(st); renderSheet();
    };
    form.appendChild(nameIn); form.appendChild(numIn); form.appendChild(btn);
    body.appendChild(form);
    body.appendChild(el('div', 'mo-sub', 'كل حاجة هنا محفوظة على الجهاز ده لوحده، زي تقدمك.'));

    var card = document.getElementById('sz-mot-card');
    if (card) renderCard();
  }

  function boot() {
    Promise.all([get('assets/summaries.json'), get('assets/qbank.json')]).then(function (a) {
      state.sum = a[0]; state.qb = a[1];
      renderCard();
    });
    var mo = new MutationObserver(function () { if (!document.getElementById('sz-mot-card')) renderCard(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
