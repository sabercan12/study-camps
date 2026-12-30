/* خطة بالوقت المتاح — إضافة للتطبيق: بتقرا محاضرات المادة وكويزاتها من ملفاتك،
   وتقسم الوقت اللي معاك عليها. مفيش أرقام مخترعة: كل اسم وكل عدد من ملفاتك،
   والحساب بمعدل مكتوب للطالب (2.5 دقيقة للصفحة، 1.2 دقيقة للسؤال). */
(function () {
  'use strict';
  var CSS = '' +
    '#sz-planfit-card{display:flex;align-items:center;gap:10px;width:100%;text-align:right;cursor:pointer;' +
      'background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:9px 10px;font:inherit;color:inherit;margin:0}' +
    'html[data-sz-theme="dark"] #sz-planfit-card{background:#13221c;border-color:#26453a;color:#e4f1e9}' +
    '#sz-planfit-card .pf-ic{flex:0 0 auto;display:grid;place-items:center;min-width:46px;height:38px;border-radius:10px;' +
      'background:#e6f4ec;color:#0f5132;font-size:11px;font-weight:800}' +
    'html[data-sz-theme="dark"] #sz-planfit-card .pf-ic{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-planfit-card .pf-t{display:block;font-size:13.5px;font-weight:800;line-height:1.6}' +
    '#sz-planfit-card .pf-s{display:block;font-size:11.5px;color:#5b7b6f;line-height:1.7;margin-top:2px}' +
    'html[data-sz-theme="dark"] #sz-planfit-card .pf-s{color:#9db6a9}' +
    '#sz-planfit-card .pf-ar{color:#7d9a8f;font-size:14px;line-height:1}' +
    '#sz-pf-wrap{position:fixed;inset:0;z-index:9999;display:none;background:rgba(4,12,9,.55);backdrop-filter:blur(3px)}' +
    '#sz-pf-wrap.is-on{display:block}' +
    '#sz-pf{position:absolute;inset:auto 0 0 0;max-height:88vh;overflow:auto;background:#f6fbf8;color:#12251d;' +
      'border-radius:20px 20px 0 0;padding:14px 14px 22px;box-shadow:0 -18px 40px -20px rgba(0,0,0,.5)}' +
    'html[data-sz-theme="dark"] #sz-pf{background:#0e1c16;color:#e4f1e9;box-shadow:0 -18px 40px -20px #000}' +
    '#sz-pf .pf-h{display:flex;align-items:center;gap:8px;margin-bottom:10px}' +
    '#sz-pf .pf-h strong{font-size:15px;flex:1}' +
    '#sz-pf .pf-x{border:0;background:#e6f0ea;color:#0f5132;width:32px;height:32px;border-radius:10px;font-size:16px;cursor:pointer}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-x{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-pf .pf-lbl{font-size:11.5px;color:#5b7b6f;margin:12px 2px 6px;font-weight:700}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-lbl{color:#9db6a9}' +
    '#sz-pf .pf-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '#sz-pf .pf-chip{border:1px solid #cfe5da;background:#fff;color:#0f5132;border-radius:11px;padding:8px 11px;font:inherit;' +
      'font-size:12.5px;font-weight:700;cursor:pointer}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-chip{background:#13221c;border-color:#26453a;color:#cfe9dc}' +
    '#sz-pf .pf-chip.is-on{background:#1e7a50;border-color:#1e7a50;color:#fff}' +
    '#sz-pf .pf-custom{display:flex;gap:6px;margin-top:8px}' +
    '#sz-pf .pf-custom input{flex:1;border:1px solid #cfe5da;border-radius:11px;padding:9px 10px;font:inherit;background:#fff;color:#12251d}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-custom input{background:#13221c;border-color:#26453a;color:#e4f1e9}' +
    '#sz-pf .pf-go{border:0;border-radius:12px;padding:10px 14px;font:inherit;font-weight:800;background:#1e7a50;color:#fff;cursor:pointer}' +
    '#sz-pf .pf-out{margin-top:12px}' +
    '#sz-pf .pf-row{display:flex;gap:8px;align-items:flex-start;background:#fff;border:1px solid #e0ece6;border-radius:12px;' +
      'padding:9px 10px;margin-bottom:6px}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-row{background:#13221c;border-color:#26453a}' +
    '#sz-pf .pf-min{flex:0 0 auto;font-size:11.5px;font-weight:800;color:#0f5132;background:#e6f4ec;border-radius:8px;padding:3px 7px;direction:ltr}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-min{background:#1c3b2e;color:#8fe0b4}' +
    '#sz-pf .pf-txt{flex:1;font-size:12.5px;line-height:1.8}' +
    '#sz-pf .pf-txt b{font-weight:800}' +
    '#sz-pf .pf-note{font-size:11.5px;line-height:1.9;color:#5b7b6f;margin-top:8px}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-note{color:#9db6a9}' +
    '#sz-pf .pf-skip{background:#fff6e8;border:1px solid #f0dcbc;border-radius:12px;padding:10px;margin-top:8px;font-size:12px;line-height:1.9;color:#7a5312}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-skip{background:#2a2113;border-color:#5a4620;color:#ffd08a}' +
    '#sz-pf .pf-sum{font-size:12px;font-weight:800;margin:10px 2px 0}' +
    '#sz-pf .pf-empty{background:#fff6e8;border:1px solid #f0dcbc;border-radius:12px;padding:12px;font-size:12.5px;line-height:1.9;color:#7a5312}' +
    'html[data-sz-theme="dark"] #sz-pf .pf-empty{background:#2a2113;border-color:#5a4620;color:#ffd08a}';

  var RATE_PAGE = 2.5, RATE_Q = 1.2, MIN_ITEM = 8;
  var state = { subj: null, minutes: 60, data: null, loading: false };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function injectCss() {
    if (document.getElementById('sz-planfit-css')) return;
    var s = document.createElement('style');
    s.id = 'sz-planfit-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function fmt(n) { return String(Math.round(n)); }
  function qbankDone() { try { return JSON.parse(localStorage.getItem('sz.qbank.done.v1') || '{}') || {}; } catch (e) { return {}; } }
  function subjMap(id) {
    if (id === 'nursing') return 'fund';
    if (id === 'physiology') return 'physio';
    return id;
  }

  function load() {
    if (state.data) return Promise.resolve(state.data);
    var get = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    return Promise.all([get('assets/summaries.json'), get('assets/qbank.json'), get('assets/exams.json')]).then(function (a) {
      state.data = { sum: a[0], qb: a[1], ex: a[2] };
      return state.data;
    });
  }

  function subjectList(d) {
    var out = [];
    var subs = (d.sum && d.sum.subjects) || [];
    subs.forEach(function (s) {
      var items = (s.items || []).slice();
      if (!items.length) return;
      out.push({ id: s.id, name: s.name, items: items });
    });
    return out;
  }

  function planFor(sub, minutes) {
    var d = state.data || {};
    var items = [];
    var sorted = sub.items.slice().sort(function (a, b) {
      var wa = (typeof a.week === 'number') ? a.week : 99, wb = (typeof b.week === 'number') ? b.week : 99;
      return wa - wb;
    });
    var keyFn = window.__szSumKey, doneFn = window.__szLecDone;
    sorted.forEach(function (it) {
      var pages = (typeof it.pages === 'number') ? it.pages : null;
      var min = pages ? Math.max(MIN_ITEM, Math.round(pages * RATE_PAGE)) : null;
      if (min == null) return;
      var idx = sub.items.indexOf(it);
      var key = '';
      try { key = (keyFn && idx >= 0) ? (keyFn(sub.id, idx) || '') : ''; } catch (e) { key = ''; }
      var done = false;
      try { done = !!(key && doneFn && doneFn(key)); } catch (e) { done = false; }
      items.push({ kind: 'ملخص', name: it.ar || it.title, pages: pages, min: min, week: it.week, done: done });
    });

    var qid = subjMap(sub.id);
    var qsub = ((d.qb && d.qb.subjects) || []).filter(function (s) { return s.id === qid; })[0];
    if (qsub) {
      var dm = qbankDone(), dp = qsub.dp || '';
      (qsub.quizzes || []).forEach(function (z) {
        var qs = z.ids ? (qsub.q || []).filter(function (q) { return z.ids.indexOf(q.n) >= 0; }) : ((typeof z.i1 === 'number' && typeof z.i0 === 'number') ? (qsub.q || []).slice(z.i0, z.i1 + 1) : []);
        var n = qs.length;
        if (!n) return;
        var solved = qs.filter(function (q) { return dm[dp + q.n]; }).length;
        items.push({ kind: 'كويز', name: z.n, questions: n, solved: solved,
          done: qs.length > 0 && solved >= qs.length, min: Math.max(5, Math.round(n * RATE_Q)) });
      });
    }
    var exsub = ((d.ex && d.ex.subjects) || []).filter(function (s) {
      return s.subject === qid || s.subject === sub.id || (s.name && sub.name && s.name === sub.name);
    })[0];
    if (exsub) {
      (exsub.exams || []).forEach(function (x) {
        var n = (x.mcq || []).length;
        if (!n) return;
        items.push({ kind: 'امتحان', name: x.title, questions: n, min: Math.round(n * RATE_Q) + 5 });
      });
    }

    var doneItems = items.filter(function (x) { return x.done; });
    var leftItems = items.filter(function (x) { return !x.done; });
    var total = leftItems.reduce(function (a, b) { return a + b.min; }, 0);
    var left = minutes, t = 0, blocks = [], skipped = [];
    leftItems.forEach(function (it) {
      if (it.min <= left) {
        blocks.push({ from: t, to: t + it.min, it: it });
        t += it.min; left -= it.min;
      } else {
        skipped.push(it);
      }
    });
    if (left >= 3) blocks.push({ from: t, to: t + left, rest: true });
    return { blocks: blocks, skipped: skipped, total: total, minutes: minutes,
      count: leftItems.length, doneCount: doneItems.length, allCount: items.length,
      doneNames: doneItems.map(function (x) { return x.name; }),
      sumDone: doneItems.filter(function (x) { return x.kind === 'ملخص'; }).length,
      sumAll: items.filter(function (x) { return x.kind === 'ملخص'; }).length };
  }

  function renderOut(host) {
    host.innerHTML = '';
    var sub = state.subj, minutes = state.minutes;
    if (!sub) { host.appendChild(el('div', 'pf-note', 'اختار المادة الأول.')); return; }
    var p = planFor(sub, minutes);
    if (!p.allCount) {
      host.appendChild(el('div', 'pf-empty', 'مفيش محاضرات مسجّلة للمادة دي في ملفاتك، فمش هقدر أعمل خطة صادقة عليها.'));
      return;
    }
    if (p.doneCount) {
      var head = p.sumAll ? ('خلصت ' + p.sumDone + ' من ' + p.sumAll + ' ملخصات') : ('خلصت ' + p.doneCount + ' من ' + p.allCount);
      var doneLine = el('div', 'pf-note', head + ' · فاضل ' + p.count + ' حاجة' + (p.total ? (' ≈ ' + p.total + ' دقيقة') : ''));
      host.appendChild(doneLine);
    }
    if (!p.count) {
      host.appendChild(el('div', 'pf-empty', 'خلصت كل حاجة في ' + sub.name + ' 👏 — مفيش فاضل أعمل عليه خطة.'));
      return;
    }
    if (!p.blocks.length) {
      var smallest = p.skipped.reduce(function (a, b) { return (a && a.min <= b.min) ? a : b; }, null);
      host.appendChild(el('div', 'pf-empty',
        'الوقت ده مش كفاية ولا لحاجة واحدة في ' + sub.name + '. أصغر حاجة عندك: ' + smallest.kind + ' «' + smallest.name + '» ≈ ' + smallest.min + ' دقيقة.'));
      return;
    }
    var sum = el('div', 'pf-sum', 'الخطة في ' + minutes + ' دقيقة · ' + sub.name + (p.doneCount ? ' (من اللي فاضل)' : ''));
    host.appendChild(sum);
    p.blocks.forEach(function (b) {
      var row = el('div', 'pf-row');
      row.appendChild(el('span', 'pf-min', b.from + '–' + b.to));
      var txt = el('div', 'pf-txt');
      if (b.rest) {
        txt.appendChild(el('b', null, 'مراجعة سريعة'));
        txt.appendChild(document.createTextNode(' — راجع اللي خلصته في الوقت الباقي.'));
      } else {
        var it = b.it;
        txt.appendChild(el('b', null, it.kind + ': ' + it.name));
        var detail = [];
        if (it.pages) detail.push(it.pages + ' صفحات');
        if (it.questions) detail.push(it.questions + ' سؤال');
        detail.push('≈ ' + it.min + ' دقيقة');
        txt.appendChild(document.createTextNode(' — ' + detail.join(' · ')));
      }
      row.appendChild(txt);
      host.appendChild(row);
    });
    if (p.skipped.length) {
      var names = p.skipped.slice(0, 3).map(function (x) { return x.kind + ' «' + x.name + '»'; }).join('، ');
      var rest = p.skipped.length > 3 ? ' و' + (p.skipped.length - 3) + ' غيرهم' : '';
      var why = p.skipped.reduce(function (a, b) { return a + b.min; }, 0);
      var box = el('div', 'pf-skip');
      box.appendChild(el('b', null, 'سيبها لبعدين: '));
      box.appendChild(document.createTextNode(names + rest + ' — محتاجة ' + why + ' دقيقة زيادة، مش هتدخل في الـ ' + minutes + ' اللي معاك.'));
      host.appendChild(box);
    }
    var note = el('div', 'pf-note',
      'المادة كلها ' + p.count + ' حاجة ≈ ' + p.total + ' دقيقة. الحساب من ملفاتك: ' +
      RATE_PAGE + ' دقيقة للصفحة و' + RATE_Q + ' دقيقة للسؤال، والترتيب على أسابيع المحاضرات في ملفاتك.');
    host.appendChild(note);
  }

  function openPanel() {
    injectCss();
    var wrap = document.getElementById('sz-pf-wrap');
    if (!wrap) {
      wrap = el('div', '');
      wrap.id = 'sz-pf-wrap';
      var sheet = el('div', '');
      sheet.id = 'sz-pf';
      var head = el('div', 'pf-h');
      head.appendChild(el('strong', null, 'خطة بالوقت المتاح'));
      var x = el('button', 'pf-x', '×');
      x.type = 'button';
      x.onclick = function () { wrap.classList.remove('is-on'); };
      head.appendChild(x);
      sheet.appendChild(head);
      sheet.appendChild(el('div', 'pf-lbl', 'المادة'));
      var chips = el('div', 'pf-chips');
      chips.id = 'pf-subs';
      sheet.appendChild(chips);
      sheet.appendChild(el('div', 'pf-lbl', 'معاك كام دقيقة؟'));
      var tchips = el('div', 'pf-chips');
      tchips.id = 'pf-times';
      sheet.appendChild(tchips);
      var cus = el('div', 'pf-custom');
      var inp = el('input', '');
      inp.type = 'number'; inp.min = '5'; inp.max = '600'; inp.placeholder = 'أو اكتب عدد الدقايق';
      var go = el('button', 'pf-go', 'اعمل الخطة');
      go.type = 'button';
      go.onclick = function () {
        var v = parseInt(inp.value, 10);
        if (v && v > 0) { state.minutes = Math.min(600, v); renderOut(document.getElementById('pf-out')); paintTimes(); }
      };
      cus.appendChild(inp); cus.appendChild(go);
      sheet.appendChild(cus);
      var out = el('div', 'pf-out');
      out.id = 'pf-out';
      sheet.appendChild(out);
      wrap.appendChild(sheet);
      wrap.onclick = function (e) { if (e.target === wrap) wrap.classList.remove('is-on'); };
      document.body.appendChild(wrap);
    }
    wrap.classList.add('is-on');
    var subsHost = document.getElementById('pf-subs');
    var timesHost = document.getElementById('pf-times');
    subsHost.innerHTML = '';
    timesHost.innerHTML = '';
    [30, 60, 90, 120, 180].forEach(function (m) {
      var b = el('button', 'pf-chip', m + ' دقيقة');
      b.type = 'button';
      b.dataset.m = m;
      b.onclick = function () { state.minutes = m; paintTimes(); renderOut(document.getElementById('pf-out')); };
      timesHost.appendChild(b);
    });
    function paintTimes() {
      [].forEach.call(timesHost.children, function (c) { c.classList.toggle('is-on', +c.dataset.m === state.minutes); });
    }
    var out = document.getElementById('pf-out');
    out.innerHTML = '<div class="pf-note">بجيب محاضراتك…</div>';
    load().then(function (d) {
      var list = subjectList(d);
      if (!list.length) { out.innerHTML = '<div class="pf-empty">مش لاقي ملفات المحاضرات دلوقتي. جرّب تفتح الصفحة والنت شغال أول مرة.</div>'; return; }
      if (!state.subj) state.subj = list[0];
      list.forEach(function (s) {
        var b = el('button', 'pf-chip', s.name);
        b.type = 'button';
        b.onclick = function () {
          state.subj = s;
          [].forEach.call(subsHost.children, function (c) { c.classList.toggle('is-on', c === b); });
          renderOut(document.getElementById('pf-out'));
        };
        if (state.subj && s.id === state.subj.id) b.classList.add('is-on');
        subsHost.appendChild(b);
      });
      paintTimes();
      renderOut(out);
    });
  }

  function mount() {
    if (document.getElementById('sz-planfit-card')) return;
    var host = document.getElementById('sz-home-cards');
    if (!host) return;
    injectCss();
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'sz-planfit-card';
    b.innerHTML = '<span class="pf-ic">خطة</span><span style="flex:1"><span class="pf-t">خطة بالوقت المتاح</span>' +
      '<span class="pf-s">قولي معاك كام دقيقة، وأنا أقسّمها على محاضرات المادة بالترتيب</span></span>' +
      '<span class="pf-ar">‹</span>';
    b.onclick = openPanel;
    var closing = host.parentElement ? host.parentElement.querySelector('.file-closing') : null;
    if (closing && closing.parentElement === host.parentElement) host.parentElement.insertBefore(b, closing);
    else host.appendChild(b);
  }

  function boot() {
    mount();
    var mo = new MutationObserver(function () { mount(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
