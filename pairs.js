/* ===== خلط المتشابهات: أسئلة على الأزواج اللي محتواك نفسه بيلخبط بينها =====
   كل زوج هنا ليه دليل من ملفات التطبيق: جملة فيها «الفرق بين…» أو «X vs Y»،
   أو كلمتين بيتشاركوا نفس الجذر الطبي (hyper/hypo…)، أو اختيارين في نفس سؤال
   من بنك الأسئلة. مفيش زوج متولّد ولا تعريف من عندنا. */
(function () {
  'use strict';
  if (window.__szPairsLoaded) return;
  window.__szPairsLoaded = 1;

  var PANEL = 'sz-pairs-panel', CARD = 'sz-pairs-card';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }
  function SUBJ() {
    try { if (window.__szSubj) return window.__szSubj; } catch (e) {}
    return ['بيوكيمستري وتغذية', 'فسيولوجي', 'أناتومي (نظري)', 'مايكروبيولوجي ومكافحة العدوى', 'أساسيات التمريض (نظري)', 'أخلاقيات المهنة والتشريعات', 'لغة إنجليزية'];
  }
  function siOfPath(p) {
    var m = String(p || '').split('/').pop() || '';
    if (/^biochem/.test(m)) return 0;
    if (/^(physio|physiology)/.test(m)) return 1;
    if (/^anatomy/.test(m)) return 2;
    if (/^micro/.test(m)) return 3;
    if (/^(nursing|fund)/.test(m)) return 4;
    if (/^ethics/.test(m)) return 5;
    if (/^english/.test(m)) return 6;
    return -1;
  }
  var BANK_SI = { biochem: 0, physio: 1, micro: 3, ethics: 5, english: 6, fund: 4 };

  var STOP = {};
  ('acting action active activity amount around across access assess assessment accuracy accurate acceptable acceptance ' +
   'adding aiming besides decides also other another because between within without during before after above below under over ' +
   'which their there these those would could should about different following first second third patient patients ' +
   'nursing nurse nurses medical clinical health disease condition treatment result results increase decrease normal abnormal ' +
   'example examples using used uses where when what with from this that have has been will more most less least').split(' ').forEach(function (w) { STOP[w] = 1; });

  /* الأزواج اللي فرقها حرف واحد أو اتنين: hypo/hyper, endo/exo… */
  var SWAPS = [['hypo', 'hyper'], ['hyper', 'hypo'], ['pre', 'post'], ['post', 'pre'], ['endo', 'exo'], ['exo', 'endo'],
    ['intra', 'inter'], ['inter', 'intra'], ['macro', 'micro'], ['micro', 'macro'], ['ante', 'post'], ['uni', 'multi'],
    ['afferent', 'efferent'], ['aerobic', 'anaerobic'], ['anaerobic', 'aerobic'], ['mal', 'ben'], ['ben', 'mal']];

  function sentences(t) {
    var out = [], buf = '', i, ch;
    for (i = 0; i < t.length; i++) {
      ch = t.charAt(i);
      buf += ch;
      if (ch === '.' || ch === '!' || ch === '?' || ch === '\u061F' || ch === '\u061B') {
        var nx = t.charAt(i + 1);
        if (nx === '' || nx === ' ' || nx === '\n') { if (buf.trim().length > 12) out.push(buf.trim()); buf = ''; i++; }
      }
    }
    if (buf.trim().length > 12) out.push(buf.trim());
    return out;
  }
  function clean(t) { return String(t || '').replace(/^[\s"'(\[]+/, '').replace(/[\s"')\].,;:?!،؛؟]+$/, '').trim(); }
  function key(a, b) {
    function n(t) { return String(t).toLowerCase().replace(/[\s\-_]+/g, ''); }
    var x = n(a), y = n(b);
    return x < y ? x + '||' + y : y + '||' + x;
  }
  function esc(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /* ---------- البيانات ---------- */
  var IDX = null, BANK = null, LOAD = null;
  function load() {
    if (LOAD) return LOAD;
    LOAD = Promise.all([
      fetch('./assets/search/index.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).catch(function () { return { sum: [] }; }),
      fetch('./assets/qbank.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).catch(function () { return { subjects: [] }; })
    ]).then(function (a) { IDX = a[0] || { sum: [] }; BANK = a[1] || { subjects: [] }; return true; });
    return LOAD;
  }

  /* جمل كل مادة، ومعاها عنوان المحاضرة */
  function corpus(si) {
    var out = [];
    ((IDX && IDX.sum) || []).forEach(function (it) {
      if (siOfPath(it.f) !== si) return;
      sentences((it.p || []).join(' ')).forEach(function (s) { out.push({ s: s, lec: it.ar || it.t || '' }); });
    });
    return out;
  }

  /* ---------- استخراج الأزواج ---------- */
  var CONTRAST = [
    { rx: /\b([A-Za-z][A-Za-z\-]{3,})\s+(?:vs\.?|versus)\s+([A-Za-z][A-Za-z\-]{3,})\b/gi, en: true },
    { rx: /\u0627\u0644\u0641\u0631\u0642\s+\u0628\u064a\u0646\s+([^.:،؛]{3,40}?)\s+و\s*([^.:،؛]{3,40})/g, en: false },
    { rx: /\b([A-Za-z][A-Za-z\-]{3,})\s+(?:مقابل|وليس|بدل)\s+([A-Za-z][A-Za-z\-]{3,})\b/gi, en: true }
  ];
  function freqOf(sents) {
    var f = {}, ar = {};
    sents.forEach(function (o) {
      (o.s.match(/[A-Za-z][A-Za-z\-]{3,}/g) || []).forEach(function (w) { var l = w.toLowerCase(); f[l] = (f[l] || 0) + 1; });
      (o.s.match(/[\u0600-\u06FF]{3,}/g) || []).forEach(function (w) { ar[w] = (ar[w] || 0) + 1; });
    });
    return { en: f, ar: ar };
  }
  function pairsOf(si) {
    var sents = corpus(si), F = freqOf(sents), map = {};
    function add(a, b, why, ev) {
      a = clean(a); b = clean(b);
      if (!a || !b || a.toLowerCase() === b.toLowerCase()) return;
      if (a.length > 42 || b.length > 42) return;
      var k = key(a, b);
      if (!map[k]) map[k] = { a: a, b: b, why: why, ev: ev };
    }
    sents.forEach(function (o) {
      CONTRAST.forEach(function (c) {
        c.rx.lastIndex = 0;
        var m;
        while ((m = c.rx.exec(o.s))) {
          var a = m[1], b = m[2];
          if (c.en) {
            var la = a.toLowerCase(), lb = b.toLowerCase();
            if (STOP[la] || STOP[lb]) continue;
            if ((F.en[la] || 0) < 2 || (F.en[lb] || 0) < 2) continue;
          } else {
            if ((F.ar[a] || 0) < 2 || (F.ar[b] || 0) < 2) continue;
          }
          add(a, b, 'المحاضرة نفسها بتفرّق بينهم', o.s);
        }
      });
      /* نفس الجذر الطبي ببادئة معاكسة */
      (o.s.match(/[A-Za-z][A-Za-z\-]{5,}/g) || []).forEach(function (w) {
        var lw = w.toLowerCase();
        SWAPS.forEach(function (p) {
          if (lw.indexOf(p[0]) !== 0) return;
          var other = p[1] + lw.slice(p[0].length);
          if (STOP[lw] || STOP[other]) return;
          if ((F.en[other] || 0) < 1) return;
          add(lw, other, 'نفس الجذر وبادئة معاكسة', o.s);
        });
      });
    });
    /* اختيارين في نفس سؤال من البنك */
    var bs = null;
    ((BANK && BANK.subjects) || []).forEach(function (s) { if (BANK_SI[s.id] === si) bs = s; });
    if (bs) {
      (bs.q || []).forEach(function (q) {
        var opts = (q.o || []).map(String);
        for (var i = 0; i < opts.length; i++) {
          for (var j = i + 1; j < opts.length; j++) {
            var a = opts[i].toLowerCase(), b = opts[j].toLowerCase();
            if (!/^[a-z][a-z\-]{3,}$/.test(a) || !/^[a-z][a-z\-]{3,}$/.test(b)) continue;
            if (STOP[a] || STOP[b]) continue;
            if (a.length !== b.length) continue;
            var d = 0;
            for (var z = 0; z < a.length; z++) if (a.charAt(z) !== b.charAt(z)) d++;
            if (d > 0 && d <= 2) add(a, b, 'الاتنين اختيارين في نفس سؤال من البنك', '');
          }
        }
      });
    }
    var list = [];
    for (var k in map) list.push(map[k]);
    list.sort(function (x, y) { return (x.a + x.b).localeCompare(y.a + y.b); });
    return list;
  }

  /* ---------- أسئلة من جمل حقيقية ---------- */
  function trimAround(t, needle, n) {
    t = String(t || '');
    var i = t.indexOf(needle);
    if (i < 0) return trim(t, n);
    var half = Math.floor((n - needle.length) / 2);
    var start = Math.max(0, i - half), end = Math.min(t.length, start + n);
    if (end === t.length) start = Math.max(0, end - n);
    var out = t.slice(start, end).trim();
    if (start > 0) out = '\u2026 ' + out;
    if (end < t.length) out = out + ' \u2026';
    return out;
  }
  function trim(t, n) {
    t = String(t || '').trim();
    if (t.length <= n) return t;
    var cut = t.slice(0, n), sp = cut.lastIndexOf(' ');
    return (sp > 40 ? cut.slice(0, sp) : cut) + ' \u2026';
  }
  /* بنختار أطول جملة فيها الكلمة ومفهومة لوحدها (فيها تعريف أو نقطتين) */
  function sentenceWith(sents, term, notTerm) {
    var re = new RegExp('(^|[^A-Za-z\\u0600-\\u06FF])' + esc(term) + '($|[^A-Za-z\\u0600-\\u06FF])', 'i');
    var neg = notTerm ? new RegExp(esc(notTerm), 'i') : null;
    var best = null, bestScore = -1;
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i].s;
      if (!re.test(s)) continue;
      if (neg && neg.test(s)) continue;
      if (s.length < 40 || s.length > 300) continue;
      var score = 0;
      if (s.indexOf(':') >= 0) score += 3;
      if (/\bis\b|\bmeans\b|\bare\b|هو |هي |يعني|تعريف|بيقول|بتقول/.test(s)) score += 2;
      if (s.length >= 60) score += 2;
      if (s.length > 190) score -= 4;
      if (score > bestScore) { bestScore = score; best = sents[i]; }
    }
    return best;
  }
  function questionsOf(si) {
    var pairs = pairsOf(si), sents = corpus(si), out = [];
    pairs.forEach(function (p) {
      var qa = sentenceWith(sents, p.a, p.b);
      var qb = sentenceWith(sents, p.b, p.a);
      function mk(term, other, src, lineA, lineB) {
        if (!src) return;
        var blank = new RegExp(esc(term), 'i');
        var stem = src.s.replace(blank, '\u2B1C');
        if (stem === src.s) return;
        out.push({ term: term, other: other, stem: stem, lec: src.lec, pair: p,
          lineTerm: lineA, lineOther: lineB });
      }
      mk(p.a, p.b, qa, qa ? qa.s : '', qb ? qb.s : '');
      mk(p.b, p.a, qb, qb ? qb.s : '', qa ? qa.s : '');
    });
    return out;
  }

  /* ---------- الستايل ---------- */
  var CSS = ''
    + '#sz-pairs-card{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0 0 8px;direction:rtl;text-align:right;font-family:inherit;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #sz-pairs-card{background:#12241d;border-color:#25463a}'
    + '#sz-pairs-card .a-ic{font-size:10px;font-weight:800;color:#0f5132;background:#e9f7ef;border-radius:8px;padding:3px 6px;line-height:1.2}'
    + 'html[data-sz-theme="dark"] #sz-pairs-card .a-ic{color:#a8e6c8;background:#1b3229}'
    + '#sz-pairs-card .a-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}'
    + 'html[data-sz-theme="dark"] #sz-pairs-card .a-t{color:#a8e6c8}'
    + '#sz-pairs-card .a-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}'
    + 'html[data-sz-theme="dark"] #sz-pairs-card .a-s{color:#9fb5ab}'
    + '#' + PANEL + '{position:fixed;inset:0;z-index:99995;display:none;flex-direction:column;background:#eef4f0}'
    + '#' + PANEL + '.is-open{display:flex}'
    + '#' + PANEL + ' .y-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #d7e8df}'
    + '#' + PANEL + ' .y-top strong{font-size:14px;color:#0f5132;flex:1;text-align:center}'
    + '#' + PANEL + ' .y-back{border:1px solid #cfe5da;background:#f3faf6;color:#0f5132;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:700}'
    + '#' + PANEL + ' .y-body{flex:1;overflow:auto;padding:12px 12px 30px;display:block}'
    + '#' + PANEL + ' .y-card{background:#fff;border:1px solid #d7e8df;border-radius:14px;padding:12px;margin:0 0 10px}'
    + '#' + PANEL + ' .y-chip{border:1px solid #cfe5da;background:#f7fbf9;color:#0f5132;border-radius:999px;padding:6px 10px;margin:0 0 6px 6px;font:inherit;font-size:12px;font-weight:700}'
    + '#' + PANEL + ' .y-chip.on{background:#0f5132;color:#fff;border-color:#0f5132}'
    + '#' + PANEL + ' .y-note{font-size:11.5px;line-height:1.7;color:#5b6f66;margin:6px 0 0}'
    + '#' + PANEL + ' .y-pair{display:flex;align-items:center;gap:6px;font-size:12.5px;line-height:1.6;background:#f7fbf9;border:1px solid #e2efe8;border-radius:10px;padding:7px 9px;margin:0 0 6px}'
    + '#' + PANEL + ' .y-pair b{color:#0f5132}'
    + '#' + PANEL + ' .y-pair i{font-style:normal;color:#8a8f8c;font-size:11px}'
    + '#' + PANEL + ' .y-start{width:100%;border:0;border-radius:14px;padding:13px;font:inherit;font-size:14px;font-weight:800;background:#0f5132;color:#fff;margin-top:6px}'
    + '#' + PANEL + ' .y-q{font-size:14px;line-height:1.9;color:#20342c;direction:rtl;margin:4px 0 10px}'
    + '#' + PANEL + ' .y-opt{display:block;width:100%;text-align:right;border:1px solid #cfe5da;background:#fff;border-radius:12px;padding:11px;margin:0 0 8px;font:inherit;font-size:13px;font-weight:700;color:#20342c}'
    + '#' + PANEL + ' .y-opt.ok{background:#eef7f2;border-color:#2fa36b;color:#0f5132}'
    + '#' + PANEL + ' .y-opt.no{background:#fff8f8;border-color:#d98c8c;color:#8c2f2f}'
    + '#' + PANEL + ' .y-why{font-size:12px;line-height:1.8;color:#20342c;background:#f7fbf9;border:1px solid #e2efe8;border-radius:12px;padding:10px;margin:0 0 8px}'
    + '#' + PANEL + ' .y-why b{color:#0f5132;display:block;margin-bottom:3px;font-size:11.5px}'
    + '#' + PANEL + ' .y-count{font-size:11.5px;color:#4a6572;margin:0 0 8px}'
    + '#' + PANEL + ' .y-next{width:100%;border:0;border-radius:14px;padding:12px;font:inherit;font-size:14px;font-weight:800;background:#0f5132;color:#fff;margin-top:4px}';
  function injectCSS() {
    if (document.getElementById('sz-pairs-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-pairs-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- الحالة ---------- */
  var st = { si: 0, pairs: [], qs: [], i: 0, picked: null, done: 0, right: 0, mode: 'list' };

  function panel() {
    injectCSS();
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="y-top"><button type="button" class="y-back" id="sz-y-close">\u2192 رجوع</button><strong>خلط المتشابهات</strong></div><div class="y-body" id="sz-y-body"></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-y-close').addEventListener('click', function () {
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    });
    return p;
  }
  function open() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    st.mode = 'list';
    load().then(render);
  }
  function body() { return document.getElementById('sz-y-body'); }

  function render() {
    var b = body();
    if (!b) return;
    b.innerHTML = '';
    if (st.mode === 'quiz') { renderQuiz(b); return; }
    var chips = el('div');
    for (var i = 0; i < SUBJ().length; i++) {
      (function (k) {
        var c = el('button', 'y-chip' + (k === st.si ? ' on' : ''), SUBJ()[k]);
        c.type = 'button';
        c.addEventListener('click', function () { st.si = k; render(); });
        chips.appendChild(c);
      })(i);
    }
    b.appendChild(chips);
    st.pairs = pairsOf(st.si);
    var box = el('div', 'y-card');
    if (!st.pairs.length) {
      box.appendChild(el('p', 'y-note', 'المادة دي مفيها محتوى كفاية في التطبيق (ملخصات وأسئلة) عشان أطلع منها أزواج متشابهة حقيقية، فمش هخترع أزواج من عندي.'));
      b.appendChild(box);
      return;
    }
    box.appendChild(el('p', 'y-count', 'لقيت ' + arNum(st.pairs.length) + ' زوج من محتواك في المادة دي.'));
    st.pairs.slice(0, 40).forEach(function (p) {
      var row = el('div', 'y-pair');
      row.appendChild(el('b', null, p.a));
      row.appendChild(el('span', null, '\u2194'));
      row.appendChild(el('b', null, p.b));
      row.appendChild(el('i', null, ' \u00b7 ' + p.why));
      box.appendChild(row);
    });
    var qn = questionsOf(st.si).length;
    box.appendChild(el('p', 'y-note', qn
      ? ('الأسئلة بتتبني من جمل محتواك نفسه: الجملة بتتعرض ناقصة الكلمة، وانت تختار بين الكلمتين. ' + arNum(qn) + ' سؤال.')
      : 'الأزواج موجودة بس مفيش جمل كفاية أعمل منها أسئلة.'));
    if (qn) {
      var go = el('button', 'y-start', 'ابدأ الأسئلة (' + arNum(qn) + ')');
      go.type = 'button';
      go.id = 'sz-y-start';
      go.addEventListener('click', function () { st.qs = questionsOf(st.si); st.i = 0; st.picked = null; st.done = 0; st.right = 0; st.mode = 'quiz'; render(); });
      box.appendChild(go);
    }
    b.appendChild(box);
  }

  function renderQuiz(b) {
    if (st.i >= st.qs.length) {
      var end = el('div', 'y-card');
      end.appendChild(el('p', 'y-count', 'خلصت ' + arNum(st.qs.length) + ' سؤال \u00b7 صح ' + arNum(st.right) + ' من ' + arNum(st.done)));
      var again = el('button', 'y-next', 'رجوع للأزواج');
      again.type = 'button';
      again.addEventListener('click', function () { st.mode = 'list'; render(); });
      end.appendChild(again);
      b.appendChild(end);
      return;
    }
    var q = st.qs[st.i];
    var head = el('div', 'y-card');
    head.appendChild(el('p', 'y-count', 'سؤال ' + arNum(st.i + 1) + ' من ' + arNum(st.qs.length) + (q.lec ? ' \u00b7 ' + q.lec : '')));
    head.appendChild(el('p', 'y-q', trimAround(q.stem, '\u2B1C', 200)));
    var opts = [q.term, q.other];
    var shown = [q.term, q.other];
    opts.forEach(function (o, k) {
      var btn = el('button', 'y-opt', shown[k]);
      btn.type = 'button';
      btn.setAttribute('dir', 'auto');
      if (st.picked != null) {
        if (shown[k] === q.term) btn.className = 'y-opt ok';
        else if (st.picked === k) btn.className = 'y-opt no';
      }
      btn.addEventListener('click', function () {
        if (st.picked != null) return;
        st.picked = k;
        st.done++;
        if (shown[k] === q.term) st.right++;
        render();
      });
      head.appendChild(btn);
    });
    b.appendChild(head);

    if (st.picked != null) {
      var why = el('div', 'y-why');
      why.appendChild(el('b', null, 'الفرق من محتواك'));
      if (q.lineTerm) {
        var l1 = el('p', null, trimAround(q.lineTerm, q.term, 180));
        l1.setAttribute('dir', 'auto');
        why.appendChild(l1);
      }
      if (q.lineOther) {
        var l2 = el('p', null, trimAround(q.lineOther, q.other, 180));
        l2.setAttribute('dir', 'auto');
        l2.style.cssText = 'margin-top:6px;color:#5b6f66';
        why.appendChild(l2);
      }
      if (!q.lineTerm && !q.lineOther) why.appendChild(el('p', null, 'الجملة اللي السؤال اتاخد منها موجودة في الملخص.'));
      b.appendChild(why);
      var nx = el('button', 'y-next', st.i + 1 >= st.qs.length ? 'النتيجة' : 'السؤال اللي بعده');
      nx.type = 'button';
      nx.id = 'sz-y-next';
      nx.addEventListener('click', function () { st.i++; st.picked = null; render(); });
      b.appendChild(nx);
    }
  }

  function buildCard() {
    var hb = window.__szHomeBox ? window.__szHomeBox() : null;
    if (!hb) return;
    var c = document.getElementById(CARD);
    if (!c) {
      c = document.createElement('button');
      c.type = 'button';
      c.id = CARD;
      c.innerHTML = '<span class="a-ic">تشابه</span><span style="flex:1"><span class="a-t">خلط المتشابهات</span><span class="a-s"></span></span><span style="color:#7d9a8f;font-size:14px;line-height:1">\u2039</span>';
      c.addEventListener('click', open);
    }
    if (c.parentNode !== hb) hb.appendChild(c);
    var s = c.querySelector('.a-s');
    if (s) s.textContent = 'أسئلة على الكلمات اللي بتتلخبط فيها، من محتواك';
  }

  injectCSS();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildCard);
  else buildCard();
  [800, 2000, 4000, 7000].forEach(function (ms) { setTimeout(buildCard, ms); });
  try {
    window.__szPairs = {
      open: open,
      pairs: function (si) { return pairsOf(si); },
      questions: function (si) { return questionsOf(si); },
      state: function () { return { si: st.si, mode: st.mode, pairs: st.pairs.length, qs: st.qs.length, i: st.i }; }
    };
  } catch (e) {}
})();
