/* ===== مراجعة بالصوت + وضع القفل =====
   الاتنين إضافة فوق التطبيق: كارت في الرئيسية، ومفيش تاب جديد ومفيش تغيير في الترتيب.
   - مراجعة بالصوت: بتقرا نص الملخص الحقيقي اللي في التطبيق (assets/search/index.json)
     بصوت الجهاز نفسه (speechSynthesis) — مفيش نت ومفيش سيرفر ومفيش تكلفة.
     بتفصل كل فقرة لجمل قصيرة، وبتفتكر وقفت فين في كل مادة.
   - وضع القفل: شاشة كاملة بمحاضرة واحدة، الشاشة بتفضل صاحية، والخروج محتاج تأكيد،
     و«خلصتها» بتعلّمها في سجلات التطبيق نفسه وبتنقل للي بعدها. */
(function () {
  var POS = 'camps3.audio.pos.v1', RATE = 'camps3.audio.rate.v1';
  var DONE = 'camps2.done.v1', CARD_A = 'sz-audio-card', CARD_L = 'sz-lock-card';
  var PANEL = 'sz-audio-panel', LOCK = 'sz-lock-view';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function arNum(n) { try { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); } catch (e) { return String(n); } }
  function todayKey() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  }
  function daysTo(iso) { return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(todayKey() + 'T00:00:00Z')) / 86400000); }
  function daysTxt(n) { if (n <= 0) return 'خلاص'; if (n === 1) return 'يوم واحد'; if (n === 2) return 'يومين'; if (n <= 10) return n + ' أيام'; return n + ' يوم'; }
  function arDate(iso) {
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(Date.parse(iso + 'T12:00:00Z'))); }
    catch (e) { return iso; }
  }
  function LEC() { return window.__szLec || {}; }
  function SUBJ() { return window.__szSubj || []; }
  function EXAMS() { var e = window.__szExams; return (e && e.EXAMS) || {}; }
  function isDone(k) { try { return !!(window.__szLecDone && window.__szLecDone(k)); } catch (e) { return !!ls(DONE, {})[k]; } }
  function filesOf(k) { try { return (window.__szLecFiles && window.__szLecFiles(k)) || []; } catch (e) { return []; } }
  function markDone(k) {
    var d = ls(DONE, {}) || {}, t = Date.now(), fs = filesOf(k);
    if (!fs.length) fs = [k];
    for (var i = 0; i < fs.length; i++) d[fs[i]] = t;
    d[k] = t;
    lset(DONE, d);
  }
  /* مادة المحاضرة من مسار الملف: biochem-/physio-/micro-/ethics-/english-/nursing- */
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

  /* ===== نص المراجعة: من فهرس البحث اللي التطبيق بيستخدمه أصلاً ===== */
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
  /* تقسيم لنُص صغيرة بدون lookbehind (سفاري القديم مش بيدعمه) */
  function sentences(txt) {
    var out = [], buf = '', i, ch;
    for (i = 0; i < txt.length; i++) {
      ch = txt.charAt(i);
      buf += ch;
      if (ch === '.' || ch === '!' || ch === '?' || ch === '؟' || ch === '؛' || ch === '\u061F') {
        var nx = txt.charAt(i + 1);
        if (nx === '' || nx === ' ') { out.push(buf.trim()); buf = ''; i++; }
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  function chunksOf(si) {
    if (!IDX || !IDX.sum) return [];
    var out = [];
    IDX.sum.forEach(function (it) {
      if (siOfPath(it.f) !== si) return;
      (it.p || []).forEach(function (para) {
        var txt = String(para || '').replace(/\s+/g, ' ').trim();
        if (!txt) return;
        sentences(txt).forEach(function (t) {
          if (t.length > 2) out.push(t);
        });
      });
    });
    return out;
  }
  function isArabic(s) {
    var ar = (s.match(/[\u0600-\u06FF]/g) || []).length, la = (s.match(/[A-Za-z]/g) || []).length;
    return ar > la;
  }

  /* ===== الأصوات ===== */
  var VOICES = [], VOICE = null, VOICE_T = 0;
  function loadVoices() {
    try { VOICES = window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : []; } catch (e) { VOICES = []; }
    var ar = VOICES.filter(function (v) { return /^ar/i.test(v.lang || ''); });
    if (ar.length) {
      VOICE = ar.filter(function (v) { return /^ar[-_]?(EG|SA|AE|EGY)/i.test(v.lang); })[0] || ar[0];
    } else {
      VOICE = null;
    }
    return VOICES;
  }
  function hasArabic() { loadVoices(); return !!VOICE; }
  if (window.speechSynthesis) {
    try { window.speechSynthesis.onvoiceschanged = function () { loadVoices(); paintVoice(); }; } catch (e) {}
    loadVoices();
  }

  /* ===== التشغيل ===== */
  var cur = { si: 0, list: [], i: 0, playing: false, utt: null };
  function posAll() { return ls(POS, {}) || {}; }
  function savePos() { var p = posAll(); p[SUBJ()[cur.si] || cur.si] = cur.i; lset(POS, p); }
  function resumeOf(si) { var p = posAll(); return Math.min(p[SUBJ()[si] || si] || 0, Math.max(0, chunksOf(si).length - 1)); }

  function speak() {
    if (!window.speechSynthesis) return;
    if (cur.i >= cur.list.length) { stopAll(); renderAudio(); return; }
    var txt = cur.list[cur.i];
    var u = new SpeechSynthesisUtterance(txt);
    if (VOICE) { try { u.voice = VOICE; } catch (e) {} u.lang = VOICE.lang || 'ar-EG'; }
    else { u.lang = isArabic(txt) ? 'ar-EG' : 'en-US'; }
    var r = ls(RATE, 1);
    u.rate = typeof r === 'number' ? r : 1;
    u.onstart = function () { spoke = true; };
    u.onend = function () { spoke = true; if (!cur.playing) return; cur.i++; savePos(); renderAudio(); speak(); };
    u.onerror = function () { if (!cur.playing) return; cur.i++; savePos(); renderAudio(); };
    cur.utt = u;
    try { window.speechSynthesis.speak(u); } catch (e) {}
  }
  var spoke = false, watchdog = 0;
  function play() {
    if (!cur.list.length) cur.list = chunksOf(cur.si);
    if (!cur.list.length) return;
    loadVoices();
    if (!VOICES.length) { say('الجهاز ده مش فيه أي صوت متاح للقراءة. جرّب تفتح التطبيق في كروم على أندرويد، أو فعّل صوت من إعدادات الجهاز.'); return; }
    cur.playing = true;
    spoke = false;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    try { speak(); } catch (e) {}
    clearTimeout(watchdog);
    watchdog = setTimeout(function () {
      if (cur.playing && !spoke) { cur.playing = false; try { window.speechSynthesis.cancel(); } catch (e) {} say('الصوت مش بيشتغل على الجهاز ده — مفيش جملة اتقريت. غالبًا مفيش صوت عربي متاح.'); renderAudio(); }
    }, 3500);
    renderAudio();
  }
  var lastSay = '';
  function say(msg) { lastSay = msg; renderAudio(); }
  function pause() {
    cur.playing = false;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    savePos();
    renderAudio();
  }
  function stopAll() { cur.playing = false; try { window.speechSynthesis.cancel(); } catch (e) {} }
  function jump(n) {
    var was = cur.playing;
    stopAll();
    cur.i = Math.max(0, Math.min(cur.list.length - 1, n));
    savePos();
    if (was) play(); else renderAudio();
  }
  function pickSubject(si) {
    stopAll();
    cur.si = si;
    cur.list = chunksOf(si);
    cur.i = resumeOf(si);
    renderAudio();
  }

  /* ===== التنسيقات ===== */
  var CSS = ''
    + '#' + CARD_A + ',#' + CARD_L + '{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0 0 8px;direction:rtl;text-align:right;font-family:inherit;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #' + CARD_A + ',html[data-sz-theme="dark"] #' + CARD_L + '{background:#12241d;border-color:#25463a}'
    + '#' + CARD_A + ' .a-ic,#' + CARD_L + ' .a-ic{font-size:10px;font-weight:800;color:#0f5132;background:#e9f7ef;border-radius:8px;padding:3px 6px;line-height:1.2}'
    + 'html[data-sz-theme="dark"] #' + CARD_A + ' .a-ic,html[data-sz-theme="dark"] #' + CARD_L + ' .a-ic{color:#a8e6c8;background:#1b3229}'
    + '#' + CARD_A + ' .a-t,#' + CARD_L + ' .a-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}'
    + 'html[data-sz-theme="dark"] #' + CARD_A + ' .a-t,html[data-sz-theme="dark"] #' + CARD_L + ' .a-t{color:#a8e6c8}'
    + '#' + CARD_A + ' .a-s,#' + CARD_L + ' .a-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}'
    + 'html[data-sz-theme="dark"] #' + CARD_A + ' .a-s,html[data-sz-theme="dark"] #' + CARD_L + ' .a-s{color:#9fb5ab}'
    /* لوحة المراجعة */
    + '#' + PANEL + '{position:fixed;inset:0;z-index:99992;display:none;background:rgba(8,24,18,.55);align-items:flex-end;direction:rtl}'
    + '#' + PANEL + '.is-open{display:flex}'
    + '#' + PANEL + ' .p-card{box-sizing:border-box;width:100%;max-height:92vh;display:flex;flex-direction:column;background:#f4f8f6;border-radius:20px 20px 0 0;overflow:hidden;font-family:inherit;text-align:right}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-card{background:#0b1512}'
    + '#' + PANEL + ' .p-top{background:#fff;border-bottom:1px solid #d7e9df;flex:0 0 auto}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-top{background:#0f1d18;border-bottom-color:#1e3a30}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-top strong{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .sz-d-back{background:#12241d;border-color:#2a4a3d;color:#a8e6c8}'
    + '#' + PANEL + ' .p-body{flex:1 1 auto;overflow-y:auto;padding:12px 12px 22px}'
    + '#' + PANEL + ' .p-sub{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}'
    + '#' + PANEL + ' .p-chip{border:1px solid #cfe5da;background:#fff;color:#0f5132;border-radius:99px;font-family:inherit;font-weight:800;font-size:11.5px;padding:7px 11px;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-chip{background:#12241d;border-color:#25463a;color:#a8e6c8}'
    + '#' + PANEL + ' .p-chip.on{background:#0f5132;border-color:#0f5132;color:#fff}'
    + '#' + PANEL + ' .p-box{background:#fff;border:1px solid #dfeae3;border-radius:16px;padding:13px 14px;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-box{background:#0f1d18;border-color:#1e3a30}'
    + '#' + PANEL + ' .p-now{font-size:13.5px;line-height:1.95;color:#15352c;margin:0;min-height:56px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-now{color:#dff3e8}'
    + '#' + PANEL + ' .p-meta{font-size:11px;color:#6b8579;margin:8px 0 0;line-height:1.7}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-meta{color:#7d9a8f}'
    + '#' + PANEL + ' .p-ctl{display:flex;gap:8px;margin:0 0 10px}'
    + '#' + PANEL + ' .p-ctl button{flex:1;min-height:46px;border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer;background:#fff;color:#0f5132;border:1px solid #cfe5da}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-ctl button{background:#12241d;border-color:#25463a;color:#a8e6c8}'
    + '#' + PANEL + ' #sz-audio-play{background:#0f5132;color:#fff;border-color:#0f5132;flex:1.4}'
    + '#' + PANEL + ' .p-warn{border:1px solid #f0d6a8;background:#fff6e8;color:#8a5a00;border-radius:12px;padding:9px 11px;font-size:11.5px;line-height:1.8;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-warn{background:#2a2114;border-color:#5c4720;color:#f0c986}'
    + '#' + PANEL + ' .p-rate{display:flex;gap:6px;margin:0 0 4px}'
    + '#' + PANEL + ' .p-rate button{flex:1;min-height:34px;border:1px solid #cfe5da;background:#fff;color:#0f5132;border-radius:10px;font-family:inherit;font-weight:800;font-size:11.5px;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .p-rate button{background:#12241d;border-color:#25463a;color:#a8e6c8}'
    + '#' + PANEL + ' .p-rate button.on{background:#0f5132;color:#fff;border-color:#0f5132}'
    /* وضع القفل */
    + '#' + LOCK + '{position:fixed;inset:0;z-index:99996;display:none;flex-direction:column;background:#08120e;color:#eaf7f0;padding:16px;direction:rtl}'
    + '#' + LOCK + '.is-open{display:flex}'
    + '#' + LOCK + ' .l-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}'
    + '#' + LOCK + ' .l-top strong{font-size:13px;color:#9fe0bd;font-weight:800}'
    + '#' + LOCK + ' .l-box{flex:0 0 auto;margin:auto 0;background:#0f1d18;border:1px solid #1e3a30;border-radius:20px;padding:20px 18px;text-align:center}'
    + '#' + LOCK + ' .l-sub{font-size:11.5px;color:#8fb3a4;font-weight:700}'
    + '#' + LOCK + ' h2{margin:8px 0 10px;font-size:20px;line-height:1.7;color:#eaf7f0;font-weight:800}'
    + '#' + LOCK + ' .l-meta{font-size:12px;color:#a9c4b7;line-height:1.9;margin:0 0 4px}'
    + '#' + LOCK + ' .l-btn{width:100%;min-height:50px;border:0;border-radius:14px;font-family:inherit;font-weight:800;font-size:15px;cursor:pointer;margin-top:10px;background:#1d8a6b;color:#04120c}'
    + '#' + LOCK + ' .l-quit{width:100%;min-height:44px;border:1px solid #2a4a3d;background:transparent;color:#9fb5ab;border-radius:12px;font-family:inherit;font-weight:700;font-size:12.5px;margin-top:10px;cursor:pointer}'
    + '#' + LOCK + ' .l-note{font-size:10.5px;color:#6f8a7f;line-height:1.8;margin:10px 0 0}';

  function inject() {
    if (document.getElementById('sz-audio-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-audio-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ===== الكروت ===== */
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function buildCards() {
    var host = window.__szHomeBox && window.__szHomeBox();
    if (!host) return;
    var a = document.getElementById(CARD_A);
    if (!a) {
      a = document.createElement('button');
      a.type = 'button'; a.id = CARD_A;
      a.innerHTML = '<span class="a-ic">صوت</span><span style="flex:1"><span class="a-t">مراجعة بالصوت</span><span class="a-s"></span></span><span style="color:#7d9a8f;font-size:14px;line-height:1">\u2039</span>';
      a.addEventListener('click', openAudio);
    }
    if (a.parentNode !== host) host.appendChild(a);
    var s = a.querySelector('.a-s');
    if (s) {
      var si = ls('camps3.audio.last.v1', 0);
      var p = posAll(), list = IDX ? chunksOf(si) : [];
      s.textContent = hasArabic()
        ? ('يقرا ملخص ' + (SUBJ()[si] || 'المادة') + ' بصوت الجهاز' + (list.length ? (' · وقفت عند ' + arNum(Math.min((p[SUBJ()[si] || si] || 0) + 1, list.length)) + ' من ' + arNum(list.length)) : ''))
        : 'مفيش صوت عربي على الجهاز — افتح اللوحة تعرف التفاصيل';
    }
    var l = document.getElementById(CARD_L);
    if (!l) {
      l = document.createElement('button');
      l.type = 'button'; l.id = CARD_L;
      l.innerHTML = '<span class="a-ic">قفل</span><span style="flex:1"><span class="a-t">وضع القفل</span><span class="a-s"></span></span><span style="color:#7d9a8f;font-size:14px;line-height:1">\u2039</span>';
      l.addEventListener('click', openLock);
    }
    if (l.parentNode !== host) host.appendChild(l);
    var ls2 = l.querySelector('.a-s');
    if (ls2) {
      var nxt = nextLecture();
      ls2.textContent = nxt ? ('محاضرة واحدة على الشاشة · ' + (SUBJ()[nxt.si] || '')) : 'مفيش محاضرات فاضلة النهاردة';
    }
  }

  /* ===== لوحة المراجعة ===== */
  function panel() {
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="p-card"><div class="p-top sz-d-top"><button type="button" class="sz-d-back" id="sz-audio-close">\u2192 رجوع</button><strong>مراجعة بالصوت</strong></div><div class="p-body" id="sz-audio-body"></div></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-audio-close').addEventListener('click', function () {
      pause();
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    });
    return p;
  }
  function paintVoice() { if (document.getElementById(PANEL).classList.contains('is-open')) renderAudio(); }
  function renderAudio() {
    var b = document.getElementById('sz-audio-body');
    if (!b) return;
    var si = cur.si, list = cur.list;
    b.innerHTML = '';
    /* اختيار المادة */
    var subs = el('div', 'p-sub');
    for (var i = 0; i < SUBJ().length; i++) {
      (function (k) {
        var c = el('button', 'p-chip' + (k === si ? ' on' : ''), SUBJ()[k]);
        c.type = 'button';
        c.addEventListener('click', function () {
          stopAll();
          cur.si = k; cur.list = chunksOf(k); cur.i = resumeOf(k);
          lset('camps3.audio.last.v1', k);
          renderAudio(); buildCards();
        });
        subs.appendChild(c);
      })(i);
    }
    b.appendChild(subs);

    /* تنبيه الصوت */
    if (!hasArabic()) {
      var w = el('div', 'p-warn', 'الجهاز ده مش فيه صوت عربي. المراجعة محتاجة صوت عربي (ar) عشان تقرا صح — من غير كده الصوت ممكن يقرا عربي غلط أو يسكت خالص. جرّب زرار التشغيل وشوف اللي بيحصل، ولو مش مقروء عندك، فعّل صوت عربي من إعدادات الجهاز.');
      b.appendChild(w);
    }
    if (lastSay) {
      var w2 = el('div', 'p-warn', lastSay);
      b.appendChild(w2);
    }
    var box = el('div', 'p-box');
    var now = el('p', 'p-now');
    now.textContent = list.length ? list[cur.i] : (IDX ? 'مفيش نص ملخص للمادة دي في التطبيق.' : 'بنجهّز النص…');
    box.appendChild(now);
    box.appendChild(el('p', 'p-meta', list.length ? ('جملة ' + arNum(cur.i + 1) + ' من ' + arNum(list.length) + ' · ' + (VOICE ? ('الصوت: ' + VOICE.name + ' (' + VOICE.lang + ')') : 'مفيش صوت عربي متاح')) : ''));
    b.appendChild(box);

    var ctl = el('div', 'p-ctl');
    var prev = el('button', null, '\u23EE'); prev.type = 'button'; prev.addEventListener('click', function () { jump(cur.i - 1); });
    var playBtn = el('button', null, cur.playing ? '\u23F8 وقف' : '\u25B6\uFE0F شغّل'); playBtn.id = 'sz-audio-play'; playBtn.type = 'button';
    playBtn.addEventListener('click', function () { if (cur.playing) pause(); else play(); });
    var next = el('button', null, '\u23ED'); next.type = 'button'; next.addEventListener('click', function () { jump(cur.i + 1); });
    ctl.appendChild(prev); ctl.appendChild(playBtn); ctl.appendChild(next);
    b.appendChild(ctl);

    var rate = el('div', 'p-rate');
    [[0.9, 'أبطأ'], [1, 'عادي'], [1.25, 'أسرع']].forEach(function (r) {
      var cur2 = ls(RATE, 1);
      var btn = el('button', (cur2 === r[0] ? 'on' : ''), r[1]);
      btn.type = 'button';
      btn.addEventListener('click', function () { lset(RATE, r[0]); stopAll(); renderAudio(); });
      rate.appendChild(btn);
    });
    b.appendChild(rate);
    var note = el('p', 'p-meta', 'بيقرا نص الملخص الحقيقي اللي في التطبيق، بصوت الجهاز نفسه: مفيش نت ومفيش أي حاجة بتتبعت. وبيفتكر وقفت فين في كل مادة.');
    note.style.textAlign = 'center';
    b.appendChild(note);
  }
  function openAudio() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    loadIndex().then(function () {
      if (!cur.list.length) {
        var last = ls('camps3.audio.last.v1', null);
        if (last === null || last === undefined || last < 0) {
          var nl = nextLecture();
          if (nl) last = nl.si;
        }
        if (last === null || last === undefined) last = 0;
        cur.si = last; cur.list = chunksOf(cur.si);
        if (!cur.list.length) { for (var z = 0; z < SUBJ().length; z++) { if (chunksOf(z).length) { cur.si = z; cur.list = chunksOf(z); break; } } }
        cur.i = resumeOf(cur.si);
      }
      renderAudio();
      buildCards();
    });
  }

  /* ===== وضع القفل ===== */
  var lockKey = null, wake = null;
  function allLecs() {
    var L = LEC(), out = [];
    for (var k in L) if (L[k]) out.push({ key: k, si: L[k][0], n: L[k][1], title: L[k][2] || ('محاضرة ' + L[k][1]) });
    return out;
  }
  function nextLecture() {
    var L = LEC(), X = EXAMS(), plan = {};
    try { plan = (window.__szPlanBuild && window.__szPlanBuild()) || {}; } catch (e) { plan = {}; }
    var today = todayKey(), list = [], k;
    for (k in plan) if (plan[k] === today && L[k] && !isDone(k)) list.push(k);
    if (!list.length) allLecs().forEach(function (x) { if (!isDone(x.key)) list.push(x.key); });
    if (!list.length) return null;
    list.sort(function (a, b) {
      var ea = X[L[a][0]] || '9999', eb = X[L[b][0]] || '9999';
      return (ea < eb ? -1 : ea > eb ? 1 : 0) || (L[a][0] - L[b][0]) || (L[a][1] - L[b][1]);
    });
    var kk = list[0], si = L[kk][0];
    return { key: kk, si: si, title: L[kk][2] || ('محاضرة ' + L[kk][1]) };
  }
  function lockView() {
    var v = document.getElementById(LOCK);
    if (v) return v;
    v = document.createElement('div');
    v.id = LOCK;
    v.setAttribute('dir', 'rtl');
    v.innerHTML = '<div class="l-top"><strong>وضع القفل</strong></div>'
      + '<div class="l-box"><div class="l-sub" id="sz-lock-sub"></div><h2 id="sz-lock-title"></h2>'
      + '<p class="l-meta" id="sz-lock-meta"></p><p class="l-meta" id="sz-lock-left"></p>'
      + '<button type="button" class="l-btn" id="sz-lock-done">خلصتها \u2713</button>'
      + '<button type="button" class="l-quit" id="sz-lock-quit">إنهاء القفل</button>'
      + '<p class="l-note">الشاشة بتفضل صاحية والقفل بيمنع الخروج من التطبيق لحد ما تعلّم المحاضرة خلصت. لو قفلت الموبايل بالزرار، القفل بيرجع لما تفتح تاني.</p></div>';
    document.body.appendChild(v);
    v.querySelector('#sz-lock-done').addEventListener('click', function () {
      if (lockKey) markDone(lockKey);
      paintLock();
      buildCards();
    });
    v.querySelector('#sz-lock-quit').addEventListener('click', function () {
      if (!confirm('تطلع من وضع القفل؟')) return;
      closeLock();
    });
    return v;
  }
  function paintLock() {
    var n = nextLecture(), v = lockView();
    lockKey = n ? n.key : null;
    if (!n) {
      v.querySelector('#sz-lock-sub').textContent = '';
      v.querySelector('#sz-lock-title').textContent = 'خلصت كل محاضراتك';
      v.querySelector('#sz-lock-meta').textContent = 'مفيش محاضرة فاضلة تتقفل عليها.';
      v.querySelector('#sz-lock-left').textContent = '';
      v.querySelector('#sz-lock-done').style.display = 'none';
      return;
    }
    var X = EXAMS(), ex = X[n.si] || '', left = 0, tot = 0;
    allLecs().forEach(function (x) { if (x.si === n.si) { tot++; if (!isDone(x.key)) left++; } });
    v.querySelector('#sz-lock-sub').textContent = SUBJ()[n.si] || 'مادة';
    v.querySelector('#sz-lock-title').textContent = n.title;
    v.querySelector('#sz-lock-meta').textContent = ex ? ('امتحانك ' + arDate(ex) + ' · فاضل ' + daysTxt(daysTo(ex))) : 'مفيش امتحان مسجّل للمادة دي';
    v.querySelector('#sz-lock-left').textContent = 'فاضل في المادة ' + arNum(left) + ' من ' + arNum(tot) + ' محاضرة';
    v.querySelector('#sz-lock-done').style.display = '';
  }
  function openLock() {
    var v = lockView();
    v.classList.add('is-open');
    paintLock();
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    try { if (v.requestFullscreen) v.requestFullscreen(); } catch (e) {}
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (w) { wake = w; }).catch(function () {});
      }
    } catch (e) {}
    try { history.pushState({ szLock: 1 }, '', '#/lock'); } catch (e) {}
    window.addEventListener('popstate', lockGuard);
    window.addEventListener('beforeunload', lockUnload);
  }
  function closeLock() {
    var v = document.getElementById(LOCK);
    if (v) v.classList.remove('is-open');
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) {}
    try { if (wake && wake.release) wake.release(); } catch (e) {}
    wake = null;
    window.removeEventListener('popstate', lockGuard);
    window.removeEventListener('beforeunload', lockUnload);
    try { document.documentElement.style.overflow = ''; } catch (e) {}
    try { if (location.hash === '#/lock') history.back(); } catch (e) {}
  }
  function lockGuard() {
    var v = document.getElementById(LOCK);
    if (!v || !v.classList.contains('is-open')) return;
    try { history.pushState({ szLock: 1 }, '', '#/lock'); } catch (e) {}
  }
  function lockUnload(e) {
    var v = document.getElementById(LOCK);
    if (!v || !v.classList.contains('is-open')) return;
    e.preventDefault();
    e.returnValue = '';
  }

  inject();
  function boot() {
    loadVoices();
    buildCards();
    loadIndex().then(buildCards).catch(function () {});
    [800, 1800, 3200, 5200, 8000].forEach(function (ms) { setTimeout(buildCards, ms); });
    setInterval(buildCards, 4000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* للاختبار بس */
  window.__szAudio = {
    open: openAudio, play: play, pause: pause, jump: jump,
    state: function () { return { si: cur.si, i: cur.i, len: cur.list.length, playing: cur.playing, voice: VOICE ? VOICE.name + ' ' + VOICE.lang : null, voices: (VOICES || []).map(function (v) { return v.lang; }) }; },
    lock: openLock, closeLock: closeLock, lockState: function () { return { key: lockKey, open: !!(document.getElementById(LOCK) || {}).classList && document.getElementById(LOCK).classList.contains('is-open') }; }
  };
})();
