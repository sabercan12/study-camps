/* تاب الترجمة — إنجليزي لعربي، جوه التطبيق.
   المصادر: Workers AI (ترجمة المصطلح + معناه)، جوجل (ترجمة الجمل + المعاني المتعددة)،
   ويكيبيديا العربية (المعنى الطبي)، وملفات الأناتومي بتاعته (أمثلة من كتابه).
   كل حاجة بتتحفظ على الجهاز، فالتكرار بيبقى فوري وبيشتغل أوفلاين. */
(function () {
  if (window.__szTrLoaded) return;
  window.__szTrLoaded = 1;

  var PANEL = 'sz-tr-panel';
  var CACHE_KEY = 'sz.tr.cache.v1';
  var CACHE_MAX = 300;
  var AI = 'https://study-camps-ai.sabercamps-auth.workers.dev/';
  var AI_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  var BOOK_URL = './assets/trbook.json';

  var CSS = [
    '#' + PANEL + '{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;background:#eef7f2;color:#0f5132;font-family:SabKufi,SabNaskh,system-ui,sans-serif;direction:rtl}',
    '#' + PANEL + '.is-open{display:flex}',
    '#' + PANEL + ' .t-top{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid #cfe5da;background:#e3f2ea}',
    '#' + PANEL + ' .t-back{border:0;background:#fff;color:#0f5132;font:inherit;font-weight:700;border-radius:12px;padding:8px 12px;cursor:pointer}',
    '#' + PANEL + ' .t-title{font-weight:700;font-size:1.05em}',
    '#' + PANEL + ' .t-body{flex:1;overflow:auto;padding:14px 16px 28px}',
    '#' + PANEL + ' .t-form{display:flex;gap:8px;margin:0 0 12px}',
    '#' + PANEL + ' .t-in{flex:1;min-width:0;border:1px solid #bfdccd;background:#fff;color:#0f5132;border-radius:14px;padding:12px 14px;font:inherit;font-size:1em}',
    '#' + PANEL + ' .t-go{border:0;background:linear-gradient(135deg,#0f5132,#1e7a50);color:#fff;font:inherit;font-weight:700;border-radius:14px;padding:12px 16px;cursor:pointer}',
    '#' + PANEL + ' .t-go[disabled]{opacity:.55}',
    '#' + PANEL + ' .t-hint{color:#4a6572;font-size:.82em;margin:0 0 12px;line-height:1.6}',
    '#' + PANEL + ' .t-card{background:#fff;border:1px solid #cfe5da;border-radius:16px;padding:14px;margin:0 0 12px;box-shadow:0 6px 18px rgba(15,81,50,.06)}',
    '#' + PANEL + ' .t-q{color:#4a6572;font-size:.9em;margin:0 0 6px;direction:ltr;text-align:right;unicode-bidi:isolate}',
    '#' + PANEL + ' .t-ans{font-size:1.18em;font-weight:700;line-height:1.7;margin:0}',
    '#' + PANEL + ' .t-ansrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '#' + PANEL + ' .t-qrow{display:flex;align-items:center;gap:8px;margin:0 0 6px}',
    '#' + PANEL + ' .t-say{border:1px solid #bfdccd;background:#e3f2ea;color:#0f5132;border-radius:999px;padding:6px 10px;font:inherit;font-size:.95em;cursor:pointer;line-height:1}',
    '#' + PANEL + ' .t-say:active{transform:scale(.96)}',
    '#' + PANEL + ' .t-say svg{display:block}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-say{background:#16261f;border-color:#1d3a30;color:#dff3e8}',
    '#' + PANEL + ' .t-sub{color:#4a6572;font-size:.82em;margin:6px 0 0}',
    '#' + PANEL + ' .t-h{font-weight:700;font-size:.95em;margin:0 0 8px;display:flex;align-items:center;gap:6px}',
    '#' + PANEL + ' .t-mean{display:flex;flex-wrap:wrap;gap:8px;margin:0}',
    '#' + PANEL + ' .t-chip{background:#e3f2ea;border:1px solid #bfdccd;border-radius:12px;padding:6px 10px;font-size:.9em}',
    '#' + PANEL + ' .t-chip b{font-weight:700}',
    '#' + PANEL + ' .t-chip span{color:#4a6572;font-size:.85em}',
    '#' + PANEL + ' .t-def{line-height:1.85;font-size:.95em;margin:0}',
    '#' + PANEL + ' .t-src{color:#4a6572;font-size:.76em;margin:8px 0 0}',
    '#' + PANEL + ' .t-ex{border-top:1px dashed #cfe5da;padding:10px 0 0;margin:10px 0 0}',
    '#' + PANEL + ' .t-ex:first-of-type{border-top:0;padding-top:0;margin-top:0}',
    '#' + PANEL + ' .t-ex .e{direction:ltr;text-align:right;unicode-bidi:isolate;color:#0f5132;font-size:.9em;margin:0 0 4px}',
    '#' + PANEL + ' .t-ex .a{margin:0;font-size:.95em;line-height:1.8}',
    '#' + PANEL + ' .t-badge{font-size:.74em;color:#4a6572;border:1px solid #cfe5da;border-radius:999px;padding:2px 8px}',
    '#' + PANEL + ' .t-err{background:#fdecea;border:1px solid #f5c6c0;color:#8a2b20;border-radius:14px;padding:12px;font-size:.9em}',
    'html[data-sz-theme="dark"] #' + PANEL + '{background:#0b1512;color:#dff3e8}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-top{background:#0f201a;border-bottom-color:#1d3a30}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-back{background:#16261f;color:#dff3e8}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-in{background:#111f19;border-color:#1d3a30;color:#eafaf1}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-card{background:#111f19;border-color:#1d3a30;box-shadow:none}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-chip{background:#16261f;border-color:#1d3a30}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-q,html[data-sz-theme="dark"] #' + PANEL + ' .t-sub,html[data-sz-theme="dark"] #' + PANEL + ' .t-hint,html[data-sz-theme="dark"] #' + PANEL + ' .t-src{color:#9dbfae}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-ex .e{color:#dff3e8}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-badge{border-color:#1d3a30;color:#9dbfae}',
    'html[data-sz-theme="dark"] #' + PANEL + ' .t-err{background:#2a1512;border-color:#5c2a22;color:#ffb9ad}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('sz-tr-css')) return;
    var s = document.createElement('style');
    s.id = 'sz-tr-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }); }

  /* ---------- cache ---------- */
  function readCache() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function writeCache(c) {
    try {
      var keys = Object.keys(c);
      if (keys.length > CACHE_MAX) {
        keys.sort(function (a, b) { return (c[a].t || 0) - (c[b].t || 0); });
        keys.slice(0, keys.length - CACHE_MAX).forEach(function (k) { delete c[k]; });
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }
  function cacheGet(k) { var c = readCache(); return c[k] || null; }
  function cachePut(k, v) { var c = readCache(); v.t = Date.now(); c[k] = v; writeCache(c); }

  /* ---------- sources ---------- */
  function jget(url, opts) {
    opts = opts || {};
    var ctrl = null, timer = null;
    try { ctrl = new AbortController(); timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, opts.timeout || 12000); } catch (e) {}
    var init = { cache: 'no-store' };
    if (ctrl) init.signal = ctrl.signal;
    return fetch(url, init).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  function googleTranslate(text) {
    var u = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ar&dt=t&dt=bd&q=' + encodeURIComponent(text);
    return jget(u).then(function (d) {
      var tr = (d && d[0] || []).map(function (x) { return x && x[0] ? x[0] : ''; }).join('');
      var senses = [];
      var bd = d && d[1];
      if (Array.isArray(bd)) {
        bd.forEach(function (pos) {
          if (!Array.isArray(pos) || typeof pos[0] !== 'string' || !Array.isArray(pos[1])) return;
          senses.push({ pos: pos[0], terms: pos[1].slice(0, 4) });
        });
      }
      return { translation: tr.trim(), senses: senses };
    });
  }

  function aiTranslate(text) {
    var u = AI + '?q=' + encodeURIComponent(text) + '&m=' + encodeURIComponent(AI_MODEL);
    return jget(u, { timeout: 20000 }).then(function (d) {
      if (!d || !d.ok) throw new Error('ai');
      var o = d.out || {};
      var txt = (o.choices && o.choices[0] && o.choices[0].message && o.choices[0].message.content) || o.response || '';
      return String(txt).trim();
    });
  }

  function wikiMeaning(term) {
    var q = encodeURIComponent(term.trim().replace(/\s+/g, '_'));
    return jget('https://ar.wikipedia.org/api/rest_v1/page/summary/' + q, { timeout: 10000 })
      .then(function (d) {
        if (!d || d.type === 'disambiguation' || !d.extract) return null;
        return { title: d.title || '', extract: d.extract, source: 'ويكيبيديا العربية' };
      })
      .catch(function () { return null; });
  }

  /* أمثلة للكلمات العادية: قاموس إنجليزي مجاني، وكل مثال بيتترجم لعربي */
  function dictExamples(word) {
    var u = 'https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word.trim());
    return jget(u, { timeout: 10000 }).then(function (d) {
      if (!Array.isArray(d)) return [];
      var out = [], seen = {};
      d.slice(0, 2).forEach(function (entry) {
        (entry.meanings || []).forEach(function (m) {
          (m.definitions || []).forEach(function (def) {
            var ex = def && def.example ? String(def.example).trim() : '';
            if (!ex || seen[ex] || ex.length < 8) return;
            seen[ex] = 1;
            out.push(ex);
          });
        });
      });
      return out.slice(0, 3);
    }).catch(function () { return []; });
  }
  function translateExamples(list) {
    return Promise.all(list.map(function (e) {
      return googleTranslate(e).then(function (g) { return { e: e, a: (g && g.translation) || '' }; })
        .catch(function () { return { e: e, a: '' }; });
    }));
  }

  var book = null, bookState = 0;
  function loadBook() {
    if (bookState === 2) return Promise.resolve(book);
    if (bookState === 1) return book._p;
    bookState = 1;
    var p = jget(BOOK_URL, { timeout: 15000 }).then(function (d) {
      book = d && d.p ? d.p : [];
      bookState = 2;
      return book;
    }).catch(function () { book = []; bookState = 2; return book; });
    book = { _p: p };
    return p;
  }
  var CTRL = /[\u202a-\u202e\u200e\u200f\u2066-\u2069]/g;
  function tidy(x) { return String(x || '').replace(CTRL, '').replace(/\s+/g, ' ').trim(); }
  function bookExamples(term) {
    var t = term.toLowerCase().trim();
    if (!Array.isArray(book)) return [];
    var clean = [], messy = [];
    for (var i = 0; i < book.length; i++) {
      var p = book[i];
      if (!p || !p.e) continue;
      if (p.e.toLowerCase().indexOf(t) < 0) continue;
      var ar = tidy(p.a), en = tidy(p.e);
      var latin = (ar.match(/[A-Za-z]/g) || []).length;
      (latin <= 6 ? clean : messy).push({ e: en, a: ar });
    }
    return clean.concat(messy).slice(0, 3);
  }


  /* كلمات من كتابه هو: صياغته بتغلب على أي ترجمة آلية */
  var OVERRIDES = {
    'median plane': 'المستوى الوسطي',
    'median': 'الوسطي',
    'thyroid cartilage': 'الغضروف الدرقي',
    'sternum': 'عظمة القص',
    'costal cartilage': 'الغضروف الضلعي',
    'costal cartilages': 'الغضاريف الضلعية',
    'anterior cruciate ligament': 'الرباط الصليبي الأمامي',
    'myometrium': 'عضل الرحم',
    'perimetrium': 'محيط الرحم',
    'endometrium': 'بطانة الرحم',
    'renal pelvis': 'الحوض الكلوي',
    'sinoatrial node': 'العقدة الجيبية الأذينية',
    'dorsal root ganglion': 'العقدة الجذرية الظهرية',
    'bronchopulmonary segment': 'القطعة القصبية الرئوية',
    'hepatic portal vein': 'الوريد البابي الكبدي',
    'sacroiliac joint': 'المفصل العجزي الحرقفي'
  };
  function overrideFor(q) {
    var k = q.toLowerCase().trim().replace(/\s+/g, ' ');
    return OVERRIDES[k] || '';
  }

  /* ---------- النطق ---------- */
  var speakAudio = null;
  function pickVoice(lang) {
    try {
      var vs = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
      for (var i = 0; i < vs.length; i++) {
        var l = (vs[i].lang || '').toLowerCase();
        if (l.indexOf(lang) === 0) return vs[i];
      }
    } catch (e) {}
    return null;
  }
  function ttsUrl(text, lang) {
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&ttsspeed=0.9&tl=' + lang + '&q=' + encodeURIComponent(text);
  }
  function speak(text, lang) {
    var t = String(text || '').trim();
    if (!t) return;
    lang = lang || 'en';
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    try { if (speakAudio) { speakAudio.pause(); speakAudio = null; } } catch (e) {}
    var v = pickVoice(lang);
    if (v && window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(t);
        u.voice = v;
        u.lang = v.lang;
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
        return 'tts';
      } catch (e) {}
    }
    try {
      speakAudio = new Audio(ttsUrl(t, lang));
      speakAudio.play();
      return 'audio';
    } catch (e) {}
    return 'none';
  }
  var SPK_SVG = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a9 9 0 0 1 0 12"/></svg>';
  function speakBtn(text, lang) {
    var b = el('button', 't-say');
    b.type = 'button';
    b.innerHTML = SPK_SVG;
    b.setAttribute('aria-label', (lang === 'ar' ? '\u0627\u0633\u0645\u0639 \u0628\u0627\u0644\u0639\u0631\u0628\u064a' : '\u0627\u0633\u0645\u0639 \u0628\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a'));
    b.addEventListener('click', function () { speak(text, lang); });
    return b;
  }

  /* ---------- view ---------- */
  var st = { q: '', busy: false, data: null, err: '' };

  function panel() {
    injectCSS();
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="t-top"><button type="button" class="t-back" id="sz-tr-close">\u2192 رجوع</button><strong class="t-title">الترجمة</strong></div><div class="t-body" id="sz-tr-body"></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-tr-close').addEventListener('click', function () {
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    });
    return p;
  }

  function render() {
    var body = document.getElementById('sz-tr-body');
    if (!body) return;
    body.innerHTML = '';

    var form = el('div', 't-form');
    var inp = el('input', 't-in');
    inp.type = 'text';
    inp.id = 'sz-tr-in';
    inp.setAttribute('dir', 'auto');
    inp.placeholder = 'اكتب كلمة أو مصطلح أو جملة بالإنجليزي…';
    inp.value = st.q;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); lookup(inp.value); } });
    var go = el('button', 't-go', st.busy ? '…' : 'ترجم');
    go.type = 'button';
    if (st.busy) go.disabled = true;
    go.addEventListener('click', function () { lookup(inp.value); });
    form.appendChild(inp); form.appendChild(go);
    body.appendChild(form);

    if (!st.data && !st.err && !st.busy) {
      body.appendChild(el('p', 't-hint', 'أي كلمة أو مصطلح طبي أو جملة كاملة. المصطلح بيرجع بمعناه الطبي، والكلمة بأكتر من معنى، ومعاها أمثلة من كتابك.'));
    }
    if (st.err) {
      var e = el('div', 't-err', st.err);
      body.appendChild(e);
    }
    var d = st.data;
    if (!d) return;

    var card = el('div', 't-card');
    var qrow = el('div', 't-qrow');
    qrow.appendChild(el('span', 't-q', d.q));
    qrow.appendChild(speakBtn(d.q, 'en'));
    card.appendChild(qrow);
    var ansrow = el('div', 't-ansrow');
    ansrow.appendChild(el('span', 't-ans', d.answer || '—'));
    if (d.answer) ansrow.appendChild(speakBtn(d.answer, 'ar'));
    card.appendChild(ansrow);
    if (d.fromCache) card.appendChild(el('p', 't-sub', 'من المحفوظ على الجهاز'));
    if (d.alts && d.alts.length) {
      card.appendChild(el('p', 't-sub', 'كمان: ' + d.alts.join(' · ')));
    }
    body.appendChild(card);

    if (d.senses && d.senses.length) {
      var c2 = el('div', 't-card');
      c2.appendChild(el('p', 't-h', 'المعاني'));
      var wrap = el('div', 't-mean');
      d.senses.forEach(function (s) {
        s.terms.forEach(function (t) {
          var chip = el('span', 't-chip');
          chip.appendChild(el('b', '', t));
          chip.appendChild(document.createTextNode(' '));
          chip.appendChild(el('span', '', s.pos));
          wrap.appendChild(chip);
        });
      });
      c2.appendChild(wrap);
      body.appendChild(c2);
    }

    if (d.meaning) {
      var c3 = el('div', 't-card');
      c3.appendChild(el('p', 't-h', (d.meaning.medical === false ? 'المعنى' : 'المعنى الطبي')));
      c3.appendChild(el('p', 't-def', d.meaning.extract));
      if (d.meaning.source) c3.appendChild(el('p', 't-src', d.meaning.source + (d.meaning.title ? ' · ' + d.meaning.title : '')));
      body.appendChild(c3);
    }

    if (d.examples && d.examples.length) {
      var c4 = el('div', 't-card');
      c4.appendChild(el('p', 't-h', d.examplesFrom === 'dict' ? 'أمثلة' : 'أمثلة من كتابك'));
      d.examples.forEach(function (p) {
        var box = el('div', 't-ex');
        box.appendChild(el('p', 'e', p.e));
        box.appendChild(el('p', 'a', p.a));
        c4.appendChild(box);
      });
      body.appendChild(c4);
    }
  }

  var MED_WORDS = new RegExp('(^|[\\s\\u060C.:;()\\[\\]\u061B\u061F])(' + 'تشريح|أنسجة|عضلة|عضلات|عصب|أعصاب|غدة|هرمون|التهاب|جراح|تمريض|طبي|عظم|عظام|رئة|كلية|قلب|كبد|معدة|أمعاء|مثانة|حوض|مفصل|رباط|غضروف|دم|وعاء دموي|شريان|وريد' + ')([\\s\\u060C.:;()\\[\\]\u061B\u061F]|$)');
  function looksMedical(q, extract) {
    var t = String(q || '').toLowerCase();
    if (bookMatches(t)) return true;
    return MED_WORDS.test(String(extract || ''));
  }
  function bookMatches(t) {
    if (!Array.isArray(book)) return false;
    for (var i = 0; i < book.length; i++) {
      if (book[i] && book[i].e && book[i].e.toLowerCase().indexOf(t) >= 0) return true;
    }
    return false;
  }

  /* المعنى الطبي: أول جملتين بس */
  function shortDef(t) {
    var x = String(t || '').replace(/\s+/g, ' ').trim();
    if (x.length <= 300) return x;
    var m = x.match(/^(.{80,300}?[.!\u061F])\s/);
    if (m) return m[1];
    return x.slice(0, 280).replace(/\s+\S*$/, '') + '\u2026';
  }

  function isTerm(q) {
    var t = q.trim();
    if (!t) return false;
    if (/[.!?؟]$/.test(t)) return false;
    var words = t.split(/\s+/).length;
    return words <= 4;
  }

  function lookup(raw) {
    var q = String(raw || '').trim();
    if (!q) return;
    st.q = q;
    var key = q.toLowerCase();
    var hit = cacheGet(key);
    if (hit) { st.data = hit.data; st.data.fromCache = true; st.err = ''; st.busy = false; render(); return; }

    st.busy = true; st.err = ''; st.data = null; render();
    var term = isTerm(q);

    var jobs = [];
    jobs.push(googleTranslate(q).catch(function () { return null; }));
    jobs.push(term ? aiTranslate(q).catch(function () { return null; }) : Promise.resolve(null));
    jobs.push(term ? wikiMeaning(q).catch(function () { return null; }) : Promise.resolve(null));
    jobs.push(loadBook().catch(function () { return []; }));
    jobs.push(term ? dictExamples(q).catch(function () { return []; }) : Promise.resolve([]));

    Promise.all(jobs).then(function (res) {
      var g = res[0], ai = res[1], wiki = res[2], dictEx = res[4] || [];
      var answer = '', alts = [], meaning = null;
      var aiTerm = '', aiMeaning = '';
      if (term) {
        if (ai) {
          var parts = ai.split(/\s+[-\u2013\u2014]\s+/);
          aiTerm = (parts[0] || '').trim();
          if (parts.length > 1) aiMeaning = parts.slice(1).join(' - ').trim();
        }
        answer = overrideFor(q) || (g && g.translation) || aiTerm || '';
        if (aiTerm && aiTerm !== answer) alts.push(aiTerm);
        if (g && g.translation && g.translation !== answer) alts.push(g.translation);
        if (wiki) meaning = { extract: shortDef(wiki.extract), source: wiki.source, title: wiki.title };
        else if (aiMeaning) meaning = { extract: aiMeaning, source: '\u0645\u0646 \u0627\u0644\u062a\u0631\u062c\u0645\u0629' };
        if (meaning) meaning.medical = looksMedical(q, meaning.extract);
      } else {
        answer = (g && g.translation) || ai || '';
      }
      if (!answer) {
        st.busy = false;
        st.err = 'مش قادر أوصل لمصدر الترجمة دلوقتي. جرّب تاني، أو اكتب الكلمة لوحدها.';
        render();
        return;
      }
      var data = {
        q: q,
        answer: answer,
        alts: alts,
        senses: g && g.senses ? g.senses : [],
        meaning: meaning,
        examples: term ? bookExamples(q) : [],
        examplesFrom: 'book'
      };
      function finish() {
        st.data = data; st.busy = false;
        cachePut(key, { data: data });
        render();
      }
      if (term && (!data.examples || !data.examples.length) && dictEx.length) {
        translateExamples(dictEx).then(function (ex) {
          data.examples = ex.filter(function (x) { return x.a; });
          data.examplesFrom = 'dict';
          finish();
        }).catch(function () { finish(); });
        return;
      }
      finish();
    });
  }

  function open() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    render();
    setTimeout(function () { var i = document.getElementById('sz-tr-in'); if (i) try { i.focus(); } catch (e) {} }, 120);
    loadBook();
  }

  function addButton() {
    var row = document.querySelector('#sz-secs-row-2') || document.querySelector('.sz-secs');
    if (!row || document.getElementById('sz-sec-tr')) return;
    var b = el('button', 'sz-sec');
    b.type = 'button';
    b.id = 'sz-sec-tr';
    var ic = el('span', 'sz-sec-row-ic', '🌐');
    b.appendChild(ic);
    b.appendChild(document.createTextNode('الترجمة'));
    b.addEventListener('click', open);
    row.appendChild(b);
  }

  injectCSS();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton);
  else addButton();
  [600, 1800, 4000, 8000].forEach(function (ms) { setTimeout(addButton, ms); });
  try {
    window.__szTr = { open: open, lookup: lookup, clearCache: function () { try { localStorage.removeItem(CACHE_KEY); } catch (e) {} } };
  } catch (e) {}
})();
