/* ===== درجتك المتوقعة =====
   بتتحسب من نتايجك انت اللي مسجّلة على الجهاز: كل سؤال بتجاوبه في «امتحن نفسك»
   بيتسجل صح أو غلط في camps3.lecq.v1، وآخر امتحان تجريبي بيتسجل في sz.qbank.exam.v1.
   مفيش رقم متوقع من غير نتايج حقيقية: المادة اللي ملهاش نتايج بتقول كده صريح. */
(function () {
  var RES = 'camps3.lecq.v1', EXAM = 'sz.qbank.exam.v1';
  var CARD_ID = 'sz-grade-card', PANEL_ID = 'sz-grade-panel';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function arNum(n) { try { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); } catch (e) { return String(n); } }
  function pct(r, t) { return t ? Math.round(r / t * 100) : 0; }

  function lec() { return window.__szLec || {}; }
  function subjNames() { return window.__szSubj || []; }
  function exams() { var e = window.__szExams; return (e && e.EXAMS) || {}; }

  /* كل سؤال اتجاوب: المفتاح شكله L0-5#12 (محاضرة ٥ في مادة ٠، سؤال ١٢) والقيمة 1 صح أو 'w' غلط. */
  function answers() {
    var m = ls(RES, {}) || {}, out = {}, k, p, v;
    for (k in m) {
      v = m[k]; if (v !== 1 && v !== 'w') continue;
      p = String(k).split('#')[0];
      if (!p || !lec()[p]) continue;
      var o = out[p] || (out[p] = { r: 0, w: 0 });
      if (v === 1) o.r++; else o.w++;
    }
    return out;
  }

  /* آخر امتحان تجريبي من البنك: بيتسجل بمادة واحدة بس (آخر امتحان عمله). */
  function lastExam() {
    var st = ls(EXAM, null);
    if (!st || !st.fin || typeof st.score !== 'number' || !st.ids) return null;
    return { si: +st.si, score: st.score, total: st.ids.length };
  }

  function rows() {
    var A = answers(), L = lec(), S = subjNames(), X = exams(), ex = lastExam();
    var bySub = {}, key, info;
    for (key in L) {
      info = L[key]; if (!info) continue;
      var si = info[0];
      var b = bySub[si] || (bySub[si] = { si: si, name: S[si] || 'مادة', exam: X[si] || '', r: 0, w: 0, lecs: [] });
      var a = A[key];
      if (!a) continue;
      b.r += a.r; b.w += a.w;
      b.lecs.push({ title: info[2] || ('محاضرة ' + info[1]), r: a.r, w: a.w, n: a.r + a.w });
    }
    var out = [];
    for (var k in bySub) {
      var s = bySub[k], t = s.r + s.w;
      s.total = t;
      s.pct = pct(s.r, t);
      s.weak = s.lecs.filter(function (x) { return x.n >= 2 && x.r < x.n; })
        .sort(function (a, b) { return (a.r / a.n - b.r / b.n) || (b.n - a.n); }).slice(0, 2);
      if (ex && ex.si === s.si) s.mock = ex;
      out.push(s);
    }
    out.sort(function (a, b) {
      var ea = a.exam || '9999', eb = b.exam || '9999';
      return (ea < eb ? -1 : ea > eb ? 1 : 0);
    });
    return out;
  }

  var CSS = ''
    + '#sz-grade-card{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0 0 8px;direction:rtl;text-align:right;font-family:inherit;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #sz-grade-card{background:#12241d;border-color:#25463a}'
    + '#sz-grade-card .g-ic{font-size:10px;font-weight:800;color:#8a5a00;background:#fff4de;border-radius:8px;padding:3px 6px;line-height:1.2}'
    + 'html[data-sz-theme="dark"] #sz-grade-card .g-ic{color:#f0c986;background:#3a2d16}'
    + '#sz-grade-card .g-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}'
    + 'html[data-sz-theme="dark"] #sz-grade-card .g-t{color:#a8e6c8}'
    + '#sz-grade-card .g-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}'
    + 'html[data-sz-theme="dark"] #sz-grade-card .g-s{color:#9fb5ab}'
    + '#sz-grade-panel{position:fixed;inset:0;z-index:99991;display:none;background:rgba(8,24,18,.55);align-items:flex-end}'
    + '#sz-grade-panel.is-open{display:flex}'
    + '#sz-grade-panel .g-card{box-sizing:border-box;width:100%;max-height:92vh;display:flex;flex-direction:column;background:#f4f8f6;border-radius:20px 20px 0 0;overflow:hidden;direction:rtl;text-align:right;font-family:inherit}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-card{background:#0b1512}'
    + '#sz-grade-panel .sz-d-top{background:#fff;border-bottom:1px solid #d7e9df;flex:0 0 auto}'
    + '#sz-grade-panel .g-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 20px}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .sz-d-top{background:#0f1d18;border-bottom-color:#1e3a30}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .sz-d-top strong{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .sz-d-back{background:#12241d;border-color:#2a4a3d;color:#a8e6c8}'
    + '#sz-grade-panel .g-sec{background:#fff;border:1px solid #dfeae3;border-radius:16px;padding:12px 14px;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-sec{background:#0f1d18;border-color:#1e3a30}'
    + '#sz-grade-panel .g-sec h3{margin:0 0 6px;font-size:14px;color:#0f5132;font-weight:800}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-sec h3{color:#a8e6c8}'
    + '#sz-grade-panel .g-big{font-size:22px;font-weight:800;color:#0f5132;line-height:1.2;margin:0 0 4px}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-big{color:#7ee2b8}'
    + '#sz-grade-panel .g-li{font-size:12.5px;color:#3d5a50;line-height:1.75;margin:0}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-li{color:#a9c4b7}'
    + '#sz-grade-panel .g-meta{font-size:11.5px;color:#6b8579;line-height:1.7;margin:2px 0 0}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-meta{color:#7d9a8f}'
    + '#sz-grade-panel .g-bar{height:7px;border-radius:99px;background:#e7f0ea;overflow:hidden;margin:6px 0 6px}'
    + 'html[data-sz-theme="dark"] #sz-grade-panel .g-bar{background:#1b3229}'
    + '#sz-grade-panel .g-bar i{display:block;height:100%;border-radius:99px;background:#1d8a6b}'
    + '#sz-grade-panel .g-empty{border-style:dashed}';

  function inject() {
    if (document.getElementById('sz-grade-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-grade-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function panel() {
    var p = document.getElementById(PANEL_ID);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL_ID;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="g-card"><div class="sz-d-top"><button type="button" class="sz-d-back" id="sz-grade-close">\u2192 رجوع</button><strong>درجتك المتوقعة</strong></div><div class="g-body" id="sz-grade-body"></div></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-grade-close').addEventListener('click', function () {
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
      try { if (location.hash === '#/grade') history.back(); } catch (e) {}
    });
    return p;
  }

  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function render() {
    var b = panel().querySelector('#sz-grade-body'), R = rows(), i;
    b.innerHTML = '';
    var head = el('div', 'g-sec');
    head.appendChild(el('h3', null, 'إيه دي بالظبط'));
    head.appendChild(el('p', 'g-li', 'محسوبة من نتايجك انت: كل سؤال بتجاوبه في «امتحن نفسك» بيتسجل صح أو غلط، وآخر امتحان تجريبي من بنك الأسئلة.'));
    head.appendChild(el('p', 'g-meta', 'مفيش أي رقم هنا متوقع من غير نتيجة حقيقية. المادة اللي لسه ملهاش نتايج مكتوب عليها كده.'));
    b.appendChild(head);

    if (!R.length) {
      var e = el('div', 'g-sec g-empty');
      e.appendChild(el('h3', null, 'لسه مفيش نتايج'));
      e.appendChild(el('p', 'g-li', 'جاوب «امتحن نفسك» في أي محاضرة، وهنا هتلاقي متوقع تجيب كام في كل مادة وأضعف جزء عندك.'));
      b.appendChild(e);
      return;
    }

    var emptyNames = [];
    R.forEach(function (s) {
      if (!s.total && !s.mock) { emptyNames.push(s.name); return; }
      var sec = el('div', 'g-sec');
      sec.appendChild(el('h3', null, s.name));
      if (s.total) {
        sec.appendChild(el('p', 'g-big', 'متوقع ' + arNum(s.pct) + '٪'));
        var bar = el('div', 'g-bar'); var fill = el('i'); fill.style.width = Math.max(2, s.pct) + '%'; bar.appendChild(fill); sec.appendChild(bar);
        sec.appendChild(el('p', 'g-li', 'من ' + arNum(s.total) + ' سؤال جاوبتهم: ' + arNum(s.r) + ' صح و' + arNum(s.w) + ' غلط.'));
        if (s.weak.length) {
          s.weak.forEach(function (w) {
            sec.appendChild(el('p', 'g-meta', 'أضعف جزء: ' + w.title + ' — ' + arNum(w.r) + ' من ' + arNum(w.n)));
          });
        } else {
          sec.appendChild(el('p', 'g-meta', 'مفيش جزء ضعيف واضح: كل اللي جاوبته في المادة دي صح.'));
        }
      }
      if (s.mock) {
        sec.appendChild(el('p', 'g-meta', 'آخر امتحان تجريبي: ' + arNum(s.mock.score) + ' من ' + arNum(s.mock.total) + ' (' + arNum(pct(s.mock.score, s.mock.total)) + '٪)'));
      }
      b.appendChild(sec);
    });

    if (emptyNames.length) {
      var em = el('div', 'g-sec g-empty');
      em.appendChild(el('h3', null, 'لسه ملهاش نتايج'));
      em.appendChild(el('p', 'g-li', emptyNames.join(' · ')));
      em.appendChild(el('p', 'g-meta', 'جاوب «امتحن نفسك» في أي محاضرة منها، وهتلاقي هنا متوقع تجيب كام فيها.'));
      b.appendChild(em);
    }
  }

  function open() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    render();
    try { history.pushState({ szGrade: 1 }, '', '#/grade'); } catch (e) {}
  }

  function card() {
    if (!window.__szLec || !Object.keys(window.__szLec).length) return;
    if (!window.__szHomeBox) return;
    var host = window.__szHomeBox(); if (!host) return;
    var c = document.getElementById(CARD_ID);
    if (!c) {
      c = document.createElement('button');
      c.type = 'button'; c.id = CARD_ID;
      c.innerHTML = '<span class="g-ic">درجة</span><span style="flex:1"><span class="g-t">درجتك المتوقعة</span><span class="g-s"></span></span><span style="color:#7d9a8f;font-size:14px;line-height:1">\u2039</span>';
      c.addEventListener('click', open);
    }
    if (c.parentNode !== host) host.appendChild(c);
    var s = c.querySelector('.g-s'), R = rows(), best = null, worst = null, n = 0;
    R.forEach(function (x) {
      if (!x.total) return;
      n++;
      if (!best || x.pct > best.pct) best = x;
      if (!worst || x.pct < worst.pct) worst = x;
    });
    if (s) {
      s.textContent = n
        ? ('من ' + arNum(n) + (n === 1 ? ' مادة' : ' مواد') + ' · أقوى ' + best.name + ' ' + arNum(best.pct) + '٪ · أضعف ' + worst.name + ' ' + arNum(worst.pct) + '٪')
        : 'لسه مفيش نتايج — جاوب «امتحن نفسك» وهتظهر';
    }
  }

  inject();
  function boot() {
    card();
    [800, 1800, 3200, 5200].forEach(function (ms) { setTimeout(card, ms); });
    setInterval(card, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__szGradeRows = rows;   /* للاختبار بس */
  window.__szGradeOpen = open;   /* للاختبار بس */
})();
