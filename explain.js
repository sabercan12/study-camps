/* ===== اشرح بصوتك: بيسمع شرحك ويقارنه بنقط المحاضرة نفسها =====
   كل حاجة هنا من ملفات التطبيق: نقط المحاضرة بتتاخد من نص الملخص اللي في
   assets/search/index.json. مفيش أي حاجة متولّدة ومفيش أي رقم متخمّن. */
(function () {
  'use strict';
  if (window.__szExplainLoaded) return;
  window.__szExplainLoaded = 1;

  var PANEL = 'sz-explain-panel', CARD = 'sz-explain-card';
  var TICKS = 'camps3.explain.ticks.v1';

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }
  function SUBJ() {
    try { if (window.__szSubj) return window.__szSubj; } catch (e) {}
    return ['بيوكيمستري وتغذية', 'فسيولوجي', 'أناتومي (نظري)', 'مايكروبيولوجي ومكافحة العدوى', 'أساسيات التمريض (نظري)', 'أخلاقيات المهنة والتشريعات', 'لغة إنجليزية'];
  }
  /* فهرس المادة من مسار الملخص */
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

  /* ---------- تطبيع الكلام العربي ---------- */
  function normalize(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .replace(/[\u060C\u061B\u061F\u066B\u066C\u066D\u06D4\u066A]/g, ' ')
      .replace(/[^\u0600-\u06FFa-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function stem(w) {
    var s = w;
    if (/^(وال|بال|فال|كال|لل)/.test(s) && s.length > 5) s = s.replace(/^(وال|بال|فال|كال|لل)/, '');
    else if (/^[وفبكل]/.test(s) && s.length > 5) s = s.slice(1);
    if (/^ال/.test(s) && s.length > 4) s = s.slice(2);
    if (s.length > 4 && /(ات|ون|ين|ها|هم|كم|نا|يه)$/.test(s)) s = s.replace(/(ات|ون|ين|ها|هم|كم|نا|يه)$/, '');
    return s;
  }
  function tokens(t) {
    var n = normalize(t), out = [], i, w;
    if (!n) return out;
    var arr = n.split(' ');
    for (i = 0; i < arr.length; i++) {
      w = arr[i];
      if (!w || w.length < 2) continue;
      out.push(w);
      var st = stem(w);
      if (st && st !== w && st.length >= 3) out.push(st);
    }
    return out;
  }
  var STOP = ('من في على عن الي الى انه انها ان هذا هذه ذلك التي الذي اللي هو هي هم احنا انا انت كمان لكن بس بعد قبل مع كل بعض غير بين حيث كما قد لا ما كان كانت يكون تكون عند لدي فيه فيها فيه و او ثم اذا لو حتي جدا اوي ازاي ليه علشان عشان ودلوقتي دلوقتي كده برضو بردو زي عايز ممكن مثلا كذلك ايضا وهذا اللي فيها عليه منه اليه').split(' ');

  /* ---------- نقط المحاضرة من نصها ---------- */
  var IDX = null, IDXLOAD = null;
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    if (IDXLOAD) return IDXLOAD;
    IDXLOAD = fetch('./assets/search/index.json', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { IDX = j || { sum: [] }; return IDX; })
      .catch(function () { IDX = { sum: [] }; return IDX; });
    return IDXLOAD;
  }
  function lecturesOf(si) {
    if (!IDX || !IDX.sum) return [];
    return IDX.sum.filter(function (it) { return siOfPath(it.f) === si; });
  }
  /* الكلمة اللي بتتكرر في المحاضرة وبتقل في باقي المحاضرات = نقطة من نقطها.
     df = في كام محاضرة ظهرت الكلمة، عشان الكلام العام (التمريض، المريض) ما يطغاش. */
  var DF = null;
  function buildDF() {
    if (DF || !IDX || !IDX.sum) return;
    DF = {};
    IDX.sum.forEach(function (it) {
      var seen = {}, toks = tokens((it.p || []).join(' ')), i, st;
      for (i = 0; i < toks.length; i++) {
        if (toks[i].length < 4) continue;
        st = stem(toks[i]);
        if (st.length < 4 || seen[st]) continue;
        seen[st] = 1;
        DF[st] = (DF[st] || 0) + 1;
      }
    });
  }
  function keyPoints(entry, want) {
    want = want || 12;
    buildDF();
    var text = (entry.p || []).join(' ');
    var toks = tokens(text);
    var freq = {}, surf = {}, i, t, st;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.length < 4) continue;
      if (STOP.indexOf(t) >= 0) continue;
      if (/^[0-9]+$/.test(t)) continue;
      st = stem(t);
      if (st.length < 4) continue;
      if (STOP.indexOf(st) >= 0) continue;
      freq[st] = (freq[st] || 0) + 1;
      if (!surf[st] || t.length > surf[st].length) surf[st] = t;
    }
    var arr = [], k, df, disp;
    for (k in freq) {
      if (freq[k] < 2) continue;
      df = (DF && DF[k]) || 1;
      disp = String(surf[k]).replace(/^(وال|بال|فال|كال|لل|ال)/, '');
      if (disp.length < 3) disp = surf[k];
      arr.push({ norm: k, count: freq[k], surf: disp, df: df,
        score: (Math.log(1 + freq[k]) * (1 + Math.min(k.length, 14) / 12)) / (1 + df) });
    }
    arr.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.count - a.count;
    });
    /* من غير تكرار: الكلمات اللي بتبدأ بنفس الخمس حروف تعتبر واحدة */
    var out = [], used = {};
    for (i = 0; i < arr.length && out.length < want; i++) {
      var pre = arr[i].norm.slice(0, 5);
      if (used[pre]) continue;
      used[pre] = 1;
      out.push(arr[i]);
    }
    return out;
  }
  function compare(transcript, points) {
    var toks = tokens(transcript), set = {}, i;
    for (i = 0; i < toks.length; i++) set[toks[i]] = 1;
    var out = [];
    points.forEach(function (p) {
      var hit = false, k;
      if (set[p.norm]) hit = true;
      else {
        for (k in set) {
          /* الكلمة اللي في كلامه بتبدأ بنفس كلمة المحاضرة (بي، ال، و بتتلزق في العربي) */
          if (k.length >= 4 && k.indexOf(p.norm) === 0) { hit = true; break; }
        }
      }
      out.push({ term: p.surf, norm: p.norm, count: p.count, hit: hit });
    });
    return out;
  }

  /* ---------- الستايل ---------- */
  var CSS = ''
    + '#' + PANEL + '{position:fixed;inset:0;z-index:99995;display:none;flex-direction:column;background:#eef4f0}'
    + '#' + PANEL + '.is-open{display:flex}'
    + '#' + PANEL + ' .x-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #d7e8df}'
    + '#' + PANEL + ' .x-top strong{font-size:14px;color:#0f5132;flex:1;text-align:center}'
    + '#' + PANEL + ' .x-back{border:1px solid #cfe5da;background:#f3faf6;color:#0f5132;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:700}'
    + '#' + PANEL + ' .x-body{flex:1;overflow:auto;padding:12px 12px 30px;display:block}'
    + '#' + PANEL + ' .x-card{background:#fff;border:1px solid #d7e8df;border-radius:14px;padding:12px;margin:0 0 10px}'
    + '#' + PANEL + ' .x-chip{border:1px solid #cfe5da;background:#f7fbf9;color:#0f5132;border-radius:999px;padding:6px 10px;margin:0 0 6px 6px;font:inherit;font-size:12px;font-weight:700}'
    + '#' + PANEL + ' .x-chip.on{background:#0f5132;color:#fff;border-color:#0f5132}'
    + '#' + PANEL + ' .x-lec{display:block;width:100%;text-align:right;border:1px solid #d7e8df;background:#fff;border-radius:12px;padding:10px;margin:0 0 8px;font:inherit}'
    + '#' + PANEL + ' .x-lec b{display:block;font-size:13px;color:#0f5132;line-height:1.4}'
    + '#' + PANEL + ' .x-lec span{display:block;font-size:11px;color:#5b6f66;margin-top:2px}'
    + '#' + PANEL + ' .x-rec{width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-size:15px;font-weight:800;background:#0f5132;color:#fff}'
    + '#' + PANEL + ' .x-rec.on{background:#8a1c1c}'
    + '#' + PANEL + ' .x-live{font-size:13px;line-height:1.8;color:#20342c;min-height:60px;background:#f7fbf9;border:1px dashed #cfe5da;border-radius:12px;padding:10px;margin-top:10px}'
    + '#' + PANEL + ' .x-live i{color:#7d9a8f;font-style:normal}'
    + '#' + PANEL + ' .x-note{font-size:11.5px;line-height:1.7;color:#5b6f66;margin:8px 0 0}'
    + '#' + PANEL + ' .x-warn{font-size:12px;line-height:1.7;color:#8a4a4a;background:#fff8f8;border:1px solid #e7c6c6;border-radius:12px;padding:10px;margin:8px 0 0}'
    + '#' + PANEL + ' .x-ok{font-size:12px;line-height:1.7;color:#0f5132;background:#f3faf6;border:1px solid #cfe5da;border-radius:12px;padding:10px;margin:8px 0 0}'
    + '#' + PANEL + ' .x-h{font-size:12.5px;font-weight:800;color:#0f5132;margin:14px 0 6px}'
    + '#' + PANEL + ' .x-item{display:flex;align-items:center;gap:8px;font-size:12.5px;line-height:1.6;padding:6px 8px;border-radius:10px;margin:0 0 5px;background:#f7fbf9;border:1px solid #e2efe8}'
    + '#' + PANEL + ' .x-item.got{background:#eef7f2;border-color:#bfe0cd}'
    + '#' + PANEL + ' .x-item.miss{background:#fff8f8;border-color:#e7c6c6}'
    + '#' + PANEL + ' .x-item .m{font-weight:800}'
    + '#' + PANEL + ' .x-item input{width:18px;height:18px;accent-color:#0f5132}'
    + '#' + PANEL + ' .x-count{font-size:12px;color:#4a6572;margin:2px 0 8px}'
    + '#' + PANEL + ' .x-audio{width:100%;margin-top:8px}'
    + '#sz-explain-card{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0 0 8px;direction:rtl;text-align:right;font-family:inherit;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #sz-explain-card{background:#12241d;border-color:#25463a}'
    + '#sz-explain-card .a-ic{font-size:10px;font-weight:800;color:#0f5132;background:#e9f7ef;border-radius:8px;padding:3px 6px;line-height:1.2}'
    + 'html[data-sz-theme="dark"] #sz-explain-card .a-ic{color:#a8e6c8;background:#1b3229}'
    + '#sz-explain-card .a-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}'
    + 'html[data-sz-theme="dark"] #sz-explain-card .a-t{color:#a8e6c8}'
    + '#sz-explain-card .a-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}'
    + 'html[data-sz-theme="dark"] #sz-explain-card .a-s{color:#9fb5ab}';
  function injectCSS() {
    if (document.getElementById('sz-explain-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-explain-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- حالة الشاشة ---------- */
  var st = { si: 0, entry: null, points: [], rec: null, sr: null, mr: null, stream: null,
    chunks: [], using: '', finals: '', interim: '', started: 0, stopping: false, err: '', audioUrl: '' };

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function panel() {
    injectCSS();
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="x-top"><button type="button" class="x-back" id="sz-x-close">\u2192 رجوع</button><strong>اشرح بصوتك</strong></div><div class="x-body" id="sz-x-body"></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-x-close').addEventListener('click', function () {
      stopAll();
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    });
    return p;
  }
  function open() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    loadIndex().then(render);
  }
  function body() { return document.getElementById('sz-x-body'); }
  function stopAll() {
    st.stopping = true;
    try { if (st.sr) st.sr.stop(); } catch (e) {}
    try { if (st.sr) st.sr.abort(); } catch (e) {}
    st.sr = null;
    try { if (st.mr && st.mr.state !== 'inactive') st.mr.stop(); } catch (e) {}
    try { if (st.stream) st.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    st.stream = null;
    st.rec = null;
  }

  /* ---------- الرسم ---------- */
  function render() {
    var b = body();
    if (!b) return;
    b.innerHTML = '';
    if (st.entry) { renderLecture(b); return; }
    var subs = el('div');
    for (var i = 0; i < SUBJ().length; i++) {
      (function (k) {
        var c = el('button', 'x-chip' + (k === st.si ? ' on' : ''), SUBJ()[k]);
        c.type = 'button';
        c.addEventListener('click', function () { st.si = k; render(); });
        subs.appendChild(c);
      })(i);
    }
    b.appendChild(subs);
    var list = lecturesOf(st.si);
    if (!list.length) {
      b.appendChild(el('p', 'x-note', 'المادة دي مفيها ولا ملخص في التطبيق، فمفيش نقط أشرح عليها.'));
      return;
    }
    b.appendChild(el('p', 'x-note', 'اختار المحاضرة، وبعدها اضغط سجّل واشرحها بأسلوبك. التطبيق بيقارن كلامك بنقط المحاضرة نفسها اللي في الملخص.'));
    list.forEach(function (it) {
      var c = el('button', 'x-lec');
      c.type = 'button';
      c.appendChild(el('b', null, it.ar || it.t || it.f));
      if (it.t && it.ar) c.appendChild(el('span', null, it.t));
      var kp = keyPoints(it).length;
      c.appendChild(el('span', null, kp ? (arNum(kp) + ' نقطة من المحاضرة') : 'النص مش كفاية'));
      c.addEventListener('click', function () {
        st.entry = it; st.points = keyPoints(it);
        st.finals = ''; st.interim = ''; st.audioUrl = ''; st.err = ''; st.using = '';
        render();
      });
      b.appendChild(c);
    });
  }

  function renderLecture(b) {
    var it = st.entry;
    var head = el('div', 'x-card');
    var t = el('strong', null, it.ar || it.t || '');
    t.style.cssText = 'display:block;font-size:14px;color:#0f5132;line-height:1.45';
    head.appendChild(t);
    if (it.t && it.ar) {
      var en = el('p', 'x-note', it.t);
      en.style.marginTop = '2px';
      head.appendChild(en);
    }
    head.appendChild(el('p', 'x-note', 'نقط المحاضرة: ' + arNum(st.points.length) + ' — كلها كلمات المحاضرة نفسها، مش حاجة متولّدة.'));
    b.appendChild(head);

    var recBox = el('div', 'x-card');
    var btn = el('button', 'x-rec' + (st.rec ? ' on' : ''), st.rec ? '\u23F9 وقّف و قارن' : '\u{1F3A4} سجّل واشرح');
    btn.type = 'button';
    btn.id = 'sz-x-rec';
    btn.addEventListener('click', function () { if (st.rec) stopRec(); else startRec(); });
    recBox.appendChild(btn);

    if (st.using === 'sr' || st.using === 'mr') {
      recBox.appendChild(el('p', 'x-note', st.using === 'sr'
        ? 'بيسمعك بالعربي وبيحوّل كلامك لنص على طول. اسيبك تتكلم براحتك، ولما تخلص اضغط وقّف.'
        : 'بنسجّل الصوت بس — التحويل التلقائي مش متاح دلوقتي. علّم على النقط اللي قلتها بنفسك.'));
    }
    if (st.err) recBox.appendChild(el('div', 'x-warn', st.err));
    var live = el('div', 'x-live');
    live.id = 'sz-x-live';
    var fin = st.finals || '';
    live.textContent = fin;
    if (st.interim) { var im = el('i', null, ' ' + st.interim); live.appendChild(im); }
    if (!fin && !st.interim) live.textContent = st.rec ? 'بتسمعك… اتكلم' : 'لسه مسجلتش حاجة';
    recBox.appendChild(live);
    if (st.audioUrl) {
      var au = el('audio', 'x-audio');
      au.controls = true;
      au.src = st.audioUrl;
      recBox.appendChild(au);
    }
    b.appendChild(recBox);

    if (!st.rec && (st.finals || st.using === 'mr')) renderResult(b);
    else if (!st.rec && !st.finals) renderPoints(b, null);

    var acts = el('div', 'x-card');
    var back = el('button', 'x-back', '\u2192 محاضرة تانية');
    back.type = 'button';
    back.addEventListener('click', function () { stopAll(); st.entry = null; st.points = []; st.finals = ''; st.interim = ''; st.audioUrl = ''; st.err = ''; st.using = ''; render(); });
    acts.appendChild(back);
    b.appendChild(acts);
  }

  function renderResult(b) {
    var res = compare(st.finals, st.points);
    var got = res.filter(function (r) { return r.hit; });
    var miss = res.filter(function (r) { return !r.hit; });
    var box = el('div', 'x-card');
    box.appendChild(el('div', 'x-h', 'اللي غطيته (' + arNum(got.length) + ')'));
    if (!got.length) box.appendChild(el('p', 'x-note', 'مفيش ولا نقطة من المحاضرة ظهرت في كلامك.'));
    got.forEach(function (r) {
      var d = el('div', 'x-item got');
      d.appendChild(el('span', 'm', '\u2713'));
      d.appendChild(el('span', null, r.term));
      box.appendChild(d);
    });
    box.appendChild(el('div', 'x-h', 'اللي ناقص (' + arNum(miss.length) + ')'));
    if (!miss.length) box.appendChild(el('p', 'x-note', 'غطيت كل نقط المحاضرة.'));
    miss.forEach(function (r) {
      var d = el('div', 'x-item miss');
      d.appendChild(el('span', 'm', '\u2022'));
      d.appendChild(el('span', null, r.term));
      box.appendChild(d);
    });
    box.appendChild(el('p', 'x-count', 'غطيت ' + arNum(got.length) + ' من ' + arNum(res.length) + ' من نقط المحاضرة.'));
    box.appendChild(el('p', 'x-note', 'المقارنة دي حرفية: بنشوف كل كلمة من كلام المحاضرة ظهرت في كلامك ولا لأ. مفيش تقييم ولا رقم من عندنا.'));
    b.appendChild(box);
  }

  function renderPoints(b, res) {
    var box = el('div', 'x-card');
    box.appendChild(el('div', 'x-h', 'نقط المحاضرة — علّم اللي قلته'));
    box.appendChild(el('p', 'x-note', 'النقط دي من نص المحاضرة نفسها. علّم عليها بنفسك لو التحويل التلقائي مش شغال عندك.'));
    var ticks = ls(TICKS, {}) || {}, key = st.entry.f;
    var mine = ticks[key] || {};
    st.points.forEach(function (p, i) {
      var row = el('label', 'x-item' + (mine[p.norm] ? ' got' : ''));
      var cb = el('input');
      cb.type = 'checkbox';
      cb.checked = !!mine[p.norm];
      cb.addEventListener('change', function () {
        var all = ls(TICKS, {}) || {};
        var m = all[key] || {};
        if (cb.checked) m[p.norm] = 1; else delete m[p.norm];
        all[key] = m;
        lset(TICKS, all);
        row.className = 'x-item' + (cb.checked ? ' got' : '');
      });
      row.appendChild(cb);
      row.appendChild(el('span', null, p.surf));
      box.appendChild(row);
    });
    b.appendChild(box);
  }

  /* ---------- التسجيل ---------- */
  function paintLive() {
    var live = document.getElementById('sz-x-live');
    if (!live) return;
    live.textContent = st.finals || '';
    if (st.interim) { var im = el('i', null, ' ' + st.interim); live.appendChild(im); }
    if (!st.finals && !st.interim) live.textContent = 'بتسمعك… اتكلم';
  }

  function startRec() {
    st.err = '';
    st.finals = '';
    st.interim = '';
    st.audioUrl = '';
    st.stopping = false;
    st.rec = true;
    var wantSR = !!SR;
    if (wantSR) {
      st.using = 'sr';
      startSR();
      startMR(true);   /* بنسجل الصوت كمان، عشان لو التحويل فشل يبقى عنده التسجيل */
    } else {
      st.using = 'mr';
      st.err = 'التحويل التلقائي للكلام مش متاح في المتصفح ده. بنسجّل الصوت، وعلّم على النقط اللي قلتها بنفسك.';
      startMR(false);
    }
    render();
  }

  function startSR() {
    var r;
    try { r = new SR(); } catch (e) {
      fallbackToMR('مش قادر أشغّل التحويل التلقائي. بنسجّل الصوت وعلّم على النقط بنفسك.');
      return;
    }
    r.lang = 'ar-EG';
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onresult = function (ev) {
      var interim = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var res = ev.results[i];
        if (res.isFinal) st.finals = (st.finals ? st.finals + ' ' : '') + String(res[0].transcript).trim();
        else interim += res[0].transcript;
      }
      st.interim = interim;
      paintLive();
    };
    r.onerror = function (ev) {
      var code = (ev && ev.error) || 'error';
      if (code === 'no-speech' || code === 'aborted') return;
      st.err = code === 'not-allowed' || code === 'service-not-allowed'
        ? 'المتصفح مش سايب التطبيق يستخدم الميكروفون. المقارنة الأوتوماتيك محتاجة إذن الميكروفون ونت — بنسجّل الصوت، وعلّم على النقط اللي قلتها بنفسك.'
        : 'التحويل التلقائي مش شغال دلوقتي. المقارنة الأوتوماتيك محتاجة نت — بنسجّل الصوت، وعلّم على النقط اللي قلتها بنفسك.';
      st.using = 'mr';
      try { r.onend = null; r.abort(); } catch (e) {}
      st.sr = null;
      if (!st.mr) startMR(false);
      render();
    };
    r.onend = function () {
      if (st.rec && !st.stopping && st.using === 'sr') {
        try { r.start(); } catch (e) {}
        return;
      }
    };
    st.sr = r;
    try { r.start(); } catch (e) {
      fallbackToMR('مش قادر أشغّل التحويل التلقائي. بنسجّل الصوت وعلّم على النقط بنفسك.');
    }
  }

  function fallbackToMR(msg) {
    st.using = 'mr';
    if (msg) st.err = msg;
    st.sr = null;
    startMR(false);
    render();
  }

  function startMR(silent) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (!silent) st.err = (st.err || '') + ' والجهاز مش بيسيب المتصفح يسجل صوت. علّم على النقط بنفسك.';
      render();
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      st.stream = stream;
      var mr = null;
      try { mr = new MediaRecorder(stream); } catch (e) { mr = null; }
      if (!mr) { if (!silent) st.err = 'مش قادر أسجل الصوت على الجهاز ده. علّم على النقط بنفسك.'; render(); return; }
      st.mr = mr;
      st.chunks = [];
      mr.ondataavailable = function (e) { if (e.data && e.data.size) st.chunks.push(e.data); };
      mr.onstop = function () {
        try {
          if (st.chunks.length) {
            var blob = new Blob(st.chunks, { type: st.chunks[0].type || 'audio/webm' });
            st.audioUrl = URL.createObjectURL(blob);
          }
        } catch (e) {}
        try { if (st.stream) st.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        st.stream = null;
        st.mr = null;
        render();
      };
      try { mr.start(); } catch (e) { if (!silent) st.err = 'مش قادر أسجل الصوت على الجهاز ده.'; }
    }).catch(function () {
      if (!silent) {
        st.err = 'الجهاز رفض إذن الميكروفون. علّم على النقط بنفسك من غير تسجيل.';
        render();
      }
    });
  }

  function stopRec() {
    st.rec = false;
    st.stopping = true;
    try { if (st.sr) { st.sr.onend = null; st.sr.stop(); } } catch (e) {}
    st.sr = null;
    try { if (st.mr && st.mr.state !== 'inactive') st.mr.stop(); } catch (e) {}
    setTimeout(render, 260);
  }

  /* ---------- كارت في الرئيسية ---------- */
  function buildCard() {
    var hb = window.__szHomeBox ? window.__szHomeBox() : null;
    if (!hb) return;
    var c = document.getElementById(CARD);
    if (!c) {
      c = document.createElement('button');
      c.type = 'button';
      c.id = CARD;
      c.innerHTML = '<span class="a-ic">اشرح</span><span style="flex:1"><span class="a-t">اشرح بصوتك</span><span class="a-s"></span></span><span style="color:#7d9a8f;font-size:14px;line-height:1">\u2039</span>';
      c.addEventListener('click', open);
    }
    if (c.parentNode !== hb) hb.appendChild(c);
    var s = c.querySelector('.a-s');
    if (s) {
      s.textContent = SR
        ? 'اتكلم وانت بتشرح، والتطبيق يقارن كلامك بنقط المحاضرة'
        : 'سجّل شرحك وعلّم على نقط المحاضرة بنفسك';
    }
  }

  injectCSS();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildCard);
  else buildCard();
  [800, 2000, 4000, 7000].forEach(function (ms) { setTimeout(buildCard, ms); });
  try {
    window.__szExplain = {
      open: open,
      keyPoints: function (si, i) { var L = lecturesOf(si); return L[i] ? keyPoints(L[i]) : []; },
      compare: compare,
      norm: normalize,
      state: function () { return { si: st.si, using: st.using, rec: !!st.rec, finals: st.finals, points: st.points.length, sr: !!SR }; },
      setTranscript: function (t) { st.finals = t; st.using = st.using || 'mr'; render(); },
      lectures: lecturesOf
    };
  } catch (e) {}
})();
