/* ===== حزمة VIP في التطبيق الحقيقي =====
   كل حاجة هنا إضافة فوق التطبيق: مفيش تاب جديد ومفيش تغيير في الترتيب.
   - الوضع الذهبي (لمسة واحدة، بيتحفظ على الجهاز)
   - كروت طايرة بميل خفيف مع حركة الصباع
   - بلاط لامع (في الوضع الذهبي)
   - وضع التركيز: شاشة فيها المحاضرة اللي بتذاكرها بس، وبتفضل لحد ما تعلّمها خلصت
   - صفحة «أرقامك»: أرقامك الحقيقية من بيانات الجهاز
   - شهادة إتمام لكل مادة خلصتها، وصورة «شارك إنجازك»
   كل رقم هنا محسوب من بيانات حقيقية على الجهاز أو من ملف التقدم. مفيش رقم من عندنا. */
(function () {
  var GOLD = 'camps3.vip.gold', TIME = 'camps3.vip.time.v1';
  var DONE = 'camps2.done.v1', STREAK = 'camps3.streak.v1', LECQ = 'camps3.lecq.v1';
  var ROW_ID = 'sz-vip-row', PANEL_ID = 'sz-vip-panel', FOCUS_ID = 'sz-vip-focus', CERT_ID = 'sz-vip-cert';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function arNum(n) { try { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); } catch (e) { return String(n); } }
  function todayKey() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  }
  function shift(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  function daysTo(iso) { return Math.round((Date.parse(iso + 'T00:00:00Z') - Date.parse(todayKey() + 'T00:00:00Z')) / 86400000); }
  function daysTxt(n) { if (n <= 0) return 'خلاص'; if (n === 1) return 'يوم واحد'; if (n === 2) return 'يومين'; if (n <= 10) return n + ' أيام'; return n + ' يوم'; }
  function arDate(iso) {
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(Date.parse(iso + 'T12:00:00Z'))); }
    catch (e) { return iso; }
  }
  function fmtDay(dt) {
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(dt); }
    catch (e) { return ''; }
  }

  function LEC() { return window.__szLec || {}; }
  function SUBJ() { return window.__szSubj || []; }
  function EXAMS() { var e = window.__szExams; return (e && e.EXAMS) || {}; }
  function filesOf(k) { try { return (window.__szLecFiles && window.__szLecFiles(k)) || []; } catch (e) { return []; } }
  function isDone(k) { try { return !!(window.__szLecDone && window.__szLecDone(k)); } catch (e) { return !!ls(DONE, {})[k]; } }
  function doneMap() { return ls(DONE, {}) || {}; }
  function myName() {
    var v = ls('camps3.visitor.v1', null) || ls('camps3.member.v1', null) || {};
    return String(v.name || 'صابر').split(' ')[0];
  }
  /* تعليم محاضرة خلصت بنفس طريقة التطبيق: مفتاح المحاضرة + مفاتيح ملفاتها، بالوقت */
  function markDone(k) {
    var d = doneMap(), t = Date.now(), fs = filesOf(k);
    if (!fs.length) fs = [k];
    for (var i = 0; i < fs.length; i++) d[fs[i]] = t;
    d[k] = t;
    lset(DONE, d);
  }

  function allLectures() {
    var L = LEC(), out = [];
    for (var k in L) if (L[k]) out.push({ key: k, si: L[k][0], n: L[k][1], title: L[k][2] || ('محاضرة ' + L[k][1]) });
    out.sort(function (a, b) { return (a.si - b.si) || (a.n - b.n); });
    return out;
  }
  function subjectStat(si) {
    var L = allLectures(), n = 0, d = 0, last = 0, first = 0, dm = doneMap();
    L.forEach(function (x) {
      if (x.si !== si) return;
      n++;
      if (!isDone(x.key)) return;
      d++;
      var t = 0, fs = filesOf(x.key);
      if (typeof dm[x.key] === 'number') t = dm[x.key];
      if (!t && fs.length) fs.forEach(function (f) { if (typeof dm[f] === 'number' && dm[f] > t) t = dm[f]; });
      if (t) { if (!first || t < first) first = t; if (t > last) last = t; }
    });
    return { si: si, n: n, done: d, first: first, last: last, complete: n > 0 && d === n };
  }
  function studyDays() {
    var a = ls(STREAK, []), set = {};
    if (Array.isArray(a)) a.forEach(function (x) { if (typeof x === 'string') set[x] = 1; });
    return Object.keys(set).sort();
  }
  function longestRun(days) {
    if (!days.length) return 0;
    var best = 1, cur = 1;
    for (var i = 1; i < days.length; i++) {
      if (days[i] === shift(days[i - 1], 1)) { cur++; if (cur > best) best = cur; } else cur = 1;
    }
    return best;
  }
  function streakNow() {
    var set = {}, a = studyDays();
    a.forEach(function (x) { set[x] = 1; });
    var d = todayKey(); if (!set[d]) d = shift(d, -1);
    var n = 0; while (set[d]) { n++; d = shift(d, -1); }
    return n;
  }
  function answers() {
    var m = ls(LECQ, {}) || {}, n = 0, r = 0, k;
    for (k in m) { if (m[k] === 1) { n++; r++; } else if (m[k] === 'w') { n++; } }
    return { n: n, r: r, pct: n ? Math.round(r / n * 100) : 0 };
  }
  function timeMs() { var v = ls(TIME, 0); return typeof v === 'number' ? v : 0; }
  function timeTxt(ms) {
    var m = Math.floor(ms / 60000);
    if (m < 1) return 'أقل من دقيقة';
    if (m < 60) return arNum(m) + ' دقيقة';
    return arNum(Math.floor(m / 60)) + ' ساعة' + ((m % 60) ? (' و' + arNum(m % 60) + ' دقيقة') : '');
  }
  function fastest() {
    var best = null;
    for (var si = 0; si < SUBJ().length; si++) {
      var s = subjectStat(si);
      if (!s.complete || !s.first || !s.last || s.last <= s.first) continue;
      var span = Math.max(1, Math.round((s.last - s.first) / 86400000));
      if (!best || span < best.span) best = { si: si, name: SUBJ()[si], span: span };
    }
    return best;
  }
  function completed() {
    var out = [];
    for (var si = 0; si < SUBJ().length; si++) {
      var s = subjectStat(si);
      if (s.complete) out.push(s);
    }
    return out;
  }

  /* ===== التنسيقات ===== */
  var CSS = ''
    + '#sz-vip-row{display:flex;gap:6px;margin:-14px 0 6px;direction:rtl}'
    + '#sz-secs .sz-sec{min-height:48px!important;padding:8px 8px!important}'
    + '#sz-vip-row button{flex:1;min-height:34px;border:1px solid #cfe5da;background:#fff;border-radius:12px;font-family:inherit;font-weight:800;font-size:11px;color:#0f5132;display:flex;align-items:center;justify-content:center;gap:4px;cursor:pointer;padding:3px 5px}'
    + 'html[data-sz-theme="dark"] #sz-vip-row button{background:#12241d;border-color:#25463a;color:#a8e6c8}'
    + '#sz-vip-row button.is-on{background:linear-gradient(160deg,#f0d68a,#c8a24a);border-color:#c8a24a;color:#2a1e06}'
    /* مسافات أضيق فوق شان الصف يبان كامل في أول شاشة — مفيش عنصر بيتشال */
    + '.cp-top .sz-credit{margin-top:-12px!important}'
    + '.cp-top .file-intro{margin-top:-14px!important}'
    + '.cp-top .sz-adhkar{margin-top:-10px!important}'
    /* لوحة ألوان أقوى في الوضع العادي: أخضر أغمق، تباين أوضح، بلاط بحدود واضحة */
    + 'html:not([data-sz-theme="dark"]) body{background:#e6f1ea}'
    + 'html:not([data-sz-theme="dark"]) .sab-bg{background-image:radial-gradient(60% 40% at 10% 0%,#7fd3ab 0%,rgba(127,211,171,0) 62%),radial-gradient(52% 36% at 95% 4%,#8fc3e8 0%,rgba(143,195,232,0) 60%),linear-gradient(180deg,#e2f2e9 0%,#edf7f1 46%,#f7fbf9 100%)!important}'
    + 'html:not([data-sz-theme="dark"]) #sz-secs .sz-sec{background:linear-gradient(160deg,#ffffff,#e6f3eb)!important;border:1px solid #a9d3bf!important;box-shadow:0 6px 16px rgba(15,81,50,.14)!important;color:#0b3d27!important}'
    + 'html:not([data-sz-theme="dark"]) .sz-d-card,html:not([data-sz-theme="dark"]) #sz-plan-card,html:not([data-sz-theme="dark"]) #sz-grade-card,html:not([data-sz-theme="dark"]) #sz-notice-card,html:not([data-sz-theme="dark"]) #sz-camp2-card{background:#fff!important;border-color:#bcdccb!important;box-shadow:0 8px 20px rgba(15,81,50,.10)!important}'
    + 'html:not([data-sz-theme="dark"]) #sz-vip-row button{background:#fff;border-color:#a9d3bf;box-shadow:0 4px 12px rgba(15,81,50,.10);color:#0b3d27}'
    /* الوضع الذهبي: بيشغّل الوضع الليلي بتاع التطبيق نفسه وبيحط فوقه ذهبي */
    + 'html[data-vip-gold="1"] .sab-bg{opacity:.45}'
    + 'html[data-vip-gold="1"] #sz-plan-card,html[data-vip-gold="1"] #sz-grade-card,html[data-vip-gold="1"] #sz-notice-card{background:linear-gradient(160deg,#1b1206,#241a09)!important;border-color:#c8a24a!important;box-shadow:0 6px 18px rgba(200,162,74,.18)!important}'
    + 'html[data-vip-gold="1"] #sz-plan-card .d-t,html[data-vip-gold="1"] #sz-grade-card .g-t{color:#f0d68a!important}'
    + 'html[data-vip-gold="1"] #sz-plan-card .d-s,html[data-vip-gold="1"] #sz-grade-card .g-s{color:#cbb98d!important}'
    + 'html[data-vip-gold="1"] #sz-plan-card .d-ic,html[data-vip-gold="1"] #sz-grade-card .g-ic{background:#3a2d16!important;color:#f0c986!important}'
    + 'html[data-vip-gold="1"] #sz-vip-row button{background:linear-gradient(160deg,#1b1206,#241a09);border-color:#c8a24a;color:#f0d68a}'
    + 'html[data-vip-gold="1"] #sz-vip-row button.is-on{background:linear-gradient(160deg,#f0d68a,#c8a24a);color:#2a1e06}'
    /* البلاط اللامع — في الوضع الذهبي بس */
    + 'html[data-vip-gold="1"] #sz-secs .sz-sec{background:linear-gradient(160deg,#1b1206,#241a09)!important;border:1px solid #c8a24a!important;color:#f0d68a!important;animation:szVipGlow 3.6s ease-in-out infinite}'
    + 'html[data-vip-gold="1"] #sz-secs .sz-sec:nth-child(2){animation-delay:.5s}'
    + 'html[data-vip-gold="1"] #sz-secs .sz-sec:nth-child(3){animation-delay:1s}'
    + 'html[data-vip-gold="1"] #sz-secs .sz-sec:nth-child(4){animation-delay:1.5s}'
    + '@keyframes szVipGlow{0%,100%{box-shadow:0 0 0 1px rgba(200,162,74,.35),0 4px 12px rgba(200,162,74,.12)}50%{box-shadow:0 0 0 1px rgba(240,214,138,.75),0 8px 22px rgba(200,162,74,.3)}}'
    + '@media (prefers-reduced-motion: reduce){html[data-vip-gold="1"] #sz-secs .sz-sec{animation:none}}'
    + '.sz-vip-tilt{will-change:transform;transition:transform .16s ease,box-shadow .16s ease}'
    /* اللوحة */
    + '#' + PANEL_ID + '{position:fixed;inset:0;z-index:99993;display:none;background:rgba(8,24,18,.55);align-items:flex-end;direction:rtl}'
    + '#' + PANEL_ID + '.is-open{display:flex}'
    + '#' + PANEL_ID + ' .v-card{box-sizing:border-box;width:100%;max-height:92vh;display:flex;flex-direction:column;background:#f4f8f6;border-radius:20px 20px 0 0;overflow:hidden;font-family:inherit;text-align:right}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-card{background:#0b1512}'
    + '#' + PANEL_ID + ' .v-top{background:#fff;border-bottom:1px solid #d7e9df;flex:0 0 auto}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-top{background:#0f1d18;border-bottom-color:#1e3a30}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-top strong{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .sz-d-back{background:#12241d;border-color:#2a4a3d;color:#a8e6c8}'
    + '#' + PANEL_ID + ' .v-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 22px}'
    + '#' + PANEL_ID + ' .v-sec{background:#fff;border:1px solid #dfeae3;border-radius:16px;padding:12px 14px;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-sec{background:#0f1d18;border-color:#1e3a30}'
    + '#' + PANEL_ID + ' .v-sec h3{margin:0 0 6px;font-size:14px;color:#0f5132;font-weight:800}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-sec h3{color:#a8e6c8}'
    + '#' + PANEL_ID + ' .v-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '#' + PANEL_ID + ' .v-num{background:#f7fbf9;border:1px solid #e3efe8;border-radius:14px;padding:10px 11px}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-num{background:#0d1a15;border-color:#1c362b}'
    + '#' + PANEL_ID + ' .v-num b{display:block;font-size:19px;color:#0f5132;font-weight:800;line-height:1.3}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-num b{color:#7ee2b8}'
    + '#' + PANEL_ID + ' .v-num span{display:block;font-size:11px;color:#3d5a50;font-weight:700;margin-top:2px;line-height:1.6}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-num span{color:#a9c4b7}'
    + '#' + PANEL_ID + ' .v-num em{display:block;font-style:normal;font-size:10px;color:#6b8579;margin-top:4px;line-height:1.65}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-num em{color:#7d9a8f}'
    + '#' + PANEL_ID + ' .v-num.wide{grid-column:1/-1}'
    + '#' + PANEL_ID + ' .v-bar{height:7px;border-radius:99px;background:#e7f0ea;overflow:hidden;margin:8px 0 0;direction:rtl}'
    + '#' + PANEL_ID + ' .v-bar i{display:block;height:100%;border-radius:99px;background:#1d8a6b}'
    + 'html[data-vip-gold="1"] #' + PANEL_ID + ' .v-bar i{background:linear-gradient(90deg,#c8a24a,#f0d68a)}'
    + '#' + PANEL_ID + ' .v-cta{width:100%;min-height:46px;border:0;border-radius:13px;background:linear-gradient(135deg,#f0d68a,#c8a24a);color:#2a1e06;font-family:inherit;font-weight:800;font-size:13.5px;cursor:pointer;margin:2px 0 10px}'
    + '#' + PANEL_ID + ' .v-certrow{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px dashed #dfeae3}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-certrow{border-top-color:#1e3a30}'
    + '#' + PANEL_ID + ' .v-certrow:first-child{border-top:0}'
    + '#' + PANEL_ID + ' .v-certrow span{flex:1;font-size:12.5px;font-weight:700;color:#0f5132}'
    + 'html[data-sz-theme="dark"] #' + PANEL_ID + ' .v-certrow span{color:#a9c4b7}'
    + '#' + PANEL_ID + ' .v-certrow button{border:1px solid #c8a24a;background:#fff8e6;color:#6b4a08;border-radius:10px;font-family:inherit;font-weight:800;font-size:11.5px;padding:6px 10px;cursor:pointer}'
    /* وضع التركيز */
    + '#' + FOCUS_ID + '{position:fixed;inset:0;z-index:99995;display:none;flex-direction:column;background:#f4f8f6;padding:14px;direction:rtl}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + '{background:#08120e}'
    + 'html[data-vip-gold="1"] #' + FOCUS_ID + '{background:#0d1b16}'
    + '#' + FOCUS_ID + '.is-open{display:flex}'
    + '#' + FOCUS_ID + ' .f-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}'
    + '#' + FOCUS_ID + ' .f-top strong{font-size:14px;color:#0f5132;font-weight:800}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + ' .f-top strong{color:#a8e6c8}'
    + '#' + FOCUS_ID + ' .f-box{flex:0 0 auto;margin:auto 0;display:flex;flex-direction:column;gap:10px;background:#fff;border:1px solid #dfeae3;border-radius:18px;padding:18px}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + ' .f-box{background:#0f1d18;border-color:#1e3a30}'
    + 'html[data-vip-gold="1"] #' + FOCUS_ID + ' .f-box{background:#140f05;border-color:#c8a24a}'
    + '#' + FOCUS_ID + ' .f-sub{font-size:11.5px;color:#6b8579;font-weight:700}'
    + '#' + FOCUS_ID + ' h2{margin:0;font-size:19px;color:#0f5132;line-height:1.6;font-weight:800}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + ' h2{color:#dff3e8}'
    + 'html[data-vip-gold="1"] #' + FOCUS_ID + ' h2{color:#f6ecd2}'
    + '#' + FOCUS_ID + ' .f-meta{font-size:12px;color:#4a6572;line-height:1.8;margin:0}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + ' .f-meta{color:#9fb5ab}'
    + '#' + FOCUS_ID + ' .f-btn{min-height:48px;border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:14px;cursor:pointer;margin-top:4px}'
    + '#' + FOCUS_ID + ' #sz-vip-fdone{background:#0f5132;color:#fff}'
    + 'html[data-vip-gold="1"] #' + FOCUS_ID + ' #sz-vip-fdone{background:linear-gradient(135deg,#f0d68a,#c8a24a);color:#2a1e06}'
    + '#' + FOCUS_ID + ' #sz-vip-fsum{background:#fff;color:#0f5132;border:1px solid #cfe5da}'
    + 'html[data-sz-theme="dark"] #' + FOCUS_ID + ' #sz-vip-fsum{background:#12241d;color:#a8e6c8;border-color:#2a4a3d}'
    /* الشهادة */
    + '#' + CERT_ID + '{position:fixed;inset:0;z-index:99997;display:none;flex-direction:column;background:rgba(6,24,15,.95);padding:14px;overflow-y:auto;direction:rtl}'
    + '#' + CERT_ID + '.is-open{display:flex}'
    + '#' + CERT_ID + ' .c-card{background:linear-gradient(160deg,#fffdf6,#fbf0d2);color:#2a1e06;border-radius:18px;padding:18px 16px;border:2px solid #c8a24a;text-align:center;margin:auto 0 0}'
    + '#' + CERT_ID + ' .c-k{font-size:11px;letter-spacing:.06em;color:#8a6a1e;font-weight:800}'
    + '#' + CERT_ID + ' .c-n{font-size:22px;margin:8px 0 2px;color:#5d3f06;font-weight:800}'
    + '#' + CERT_ID + ' .c-s{font-size:15px;margin:6px 0 2px;color:#3a2b0d;font-weight:800;line-height:1.7}'
    + '#' + CERT_ID + ' .c-line{height:1px;background:linear-gradient(90deg,transparent,#c8a24a,transparent);margin:11px 0}'
    + '#' + CERT_ID + ' .c-m{font-size:11.5px;color:#6b5a2c;line-height:1.95}'
    + '#' + CERT_ID + ' .c-seal{width:56px;height:56px;margin:0 auto 4px;display:block}'
    + '#' + CERT_ID + ' .c-btns{display:flex;gap:8px;margin-top:12px}'
    + '#' + CERT_ID + ' .c-btns button{flex:1;min-height:46px;border:0;border-radius:13px;font-family:inherit;font-weight:800;font-size:13px;cursor:pointer;background:#fdf3d8;color:#3a2b0d}'
    + '#' + CERT_ID + ' #sz-vip-csave{background:linear-gradient(135deg,#f0d68a,#c8a24a);color:#2a1e06}';

  function inject() {
    if (document.getElementById('sz-vip-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-vip-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ===== الوضع الذهبي ===== */
  function goldOn() { return document.documentElement.getAttribute('data-vip-gold') === '1'; }
  var PREV = 'camps3.vip.prevtheme';
  function applyTheme(t) {
    try { document.documentElement.setAttribute('data-sz-theme', t === 'dark' ? 'dark' : 'light'); } catch (e) {}
    try { localStorage.setItem('sz.theme.v1', t === 'dark' ? 'dark' : 'light'); } catch (e) {}
  }
  function setGold(on) {
    if (on) {
      lset(PREV, document.documentElement.getAttribute('data-sz-theme') === 'dark' ? 'dark' : 'light');
      applyTheme('dark');
      document.documentElement.setAttribute('data-vip-gold', '1');
    } else {
      document.documentElement.removeAttribute('data-vip-gold');
      applyTheme(ls(PREV, 'light'));
    }
    lset(GOLD, on ? 1 : 0);
    var b = document.getElementById('sz-vip-goldbtn');
    if (b) { b.classList.toggle('is-on', !!on); b.querySelector('i').textContent = on ? '✨ ذهبي شغال' : '✨ ذهبي'; }
  }

  /* ===== الكروت الطايرة ===== */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tilt(el) {
    if (reduce || !el || el.getAttribute('data-vip-tilt') === '1') return;
    el.setAttribute('data-vip-tilt', '1');
    el.classList.add('sz-vip-tilt');
    var raf = 0;
    function move(e) {
      var t = e.touches ? e.touches[0] : e;
      if (!t) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var px = (t.clientX - r.left) / r.width - 0.5, py = (t.clientY - r.top) / r.height - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        el.style.transform = 'perspective(640px) rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-2px)';
      });
    }
    function rest() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      el.style.transform = '';
    }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerdown', move);
    el.addEventListener('pointerleave', rest);
    el.addEventListener('pointerup', rest);
    el.addEventListener('pointercancel', rest);
  }
  function tiltAll() {
    ['sz-plan-card', 'sz-grade-card', 'sz-notice-card'].forEach(function (id) {
      var e = document.getElementById(id); if (e) tilt(e);
    });
    var row = document.getElementById(ROW_ID);
    if (row) Array.prototype.forEach.call(row.children, function (b) { tilt(b); });
  }

  /* ===== صف الأزرار في الرئيسية ===== */
  function buildRow() {
    var host = window.__szHomeBox && window.__szHomeBox();
    if (!host) return;
    var row = document.getElementById(ROW_ID);
    if (!row) {
      row = document.createElement('div');
      row.id = ROW_ID;
      row.innerHTML = '<button type="button" id="sz-vip-goldbtn"><i>\u2728 ذهبي</i></button>'
        + '<button type="button" id="sz-vip-focusbtn">\uD83C\uDFAF وضع التركيز</button>'
        + '<button type="button" id="sz-vip-numsbtn">\uD83C\uDFC5 أرقامك</button>';
      row.querySelector('#sz-vip-goldbtn').addEventListener('click', function () { setGold(!goldOn()); });
      row.querySelector('#sz-vip-focusbtn').addEventListener('click', openFocus);
      row.querySelector('#sz-vip-numsbtn').addEventListener('click', openPanel);
    }
    /* مكانه: بعد كارت الصلاة وقبل بلاط الأقسام — أول شاشة من غير سكرول */
    var secs = document.getElementById('sz-secs');
    if (secs && secs.parentNode) {
      if (row.nextElementSibling !== secs) secs.parentNode.insertBefore(row, secs);
    } else if (row.parentNode !== host) {
      host.appendChild(row);
    }
    setGold(goldOn());
    tiltAll();
  }

  /* ===== أرقامك ===== */
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function panel() {
    var p = document.getElementById(PANEL_ID);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL_ID;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="v-card"><div class="v-top sz-d-top"><button type="button" class="sz-d-back" id="sz-vip-close">\u2192 رجوع</button><strong>أرقامك</strong></div><div class="v-body" id="sz-vip-body"></div></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-vip-close').addEventListener('click', function () {
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
      try { if (location.hash === '#/vip') history.back(); } catch (e) {}
    });
    return p;
  }
  function numCard(b, s, e, wide) {
    var d = el('div', 'v-num' + (wide ? ' wide' : ''));
    d.appendChild(el('b', null, b));
    d.appendChild(el('span', null, s));
    if (e) d.appendChild(el('em', null, e));
    return d;
  }
  function renderPanel() {
    var b = panel().querySelector('#sz-vip-body'), i;
    b.innerHTML = '';
    var L = allLectures(), done = 0;
    L.forEach(function (x) { if (isDone(x.key)) done++; });
    var days = studyDays(), A = answers(), t = timeMs(), fast = fastest();
    var head = el('div', 'v-sec');
    head.appendChild(el('h3', null, 'أرقامك من بياناتك'));
    var g = el('div', 'v-grid');
    g.appendChild(numCard(arNum(done) + ' من ' + arNum(L.length), 'محاضرة خلصتها', 'من علامات «خلصت» اللي في التطبيق.'));
    var bar = el('div', 'v-bar'); var fill = el('i'); fill.style.width = (L.length ? Math.max(2, Math.round(done / L.length * 100)) : 0) + '%'; bar.appendChild(fill);
    var barWrap = el('div', 'v-num wide'); barWrap.appendChild(bar); g.appendChild(barWrap);
    g.appendChild(numCard(arNum(days.length), 'يوم ذاكرت فيهم', 'أيام مسجّلة في سجل المذاكرة.'));
    g.appendChild(numCard(arNum(longestRun(days)), 'أطول سلسلة أيام ورا بعض', 'أطول عدد أيام متتالية ذاكرت فيهم.'));
    g.appendChild(numCard(A.n ? (arNum(A.pct) + '%') : '—', 'نسبة الصح في أسئلة المحاضرات', A.n ? ('من ' + arNum(A.n) + ' سؤال حلّيتهم.') : 'لسه محلّتش أسئلة محاضرات.'));
    g.appendChild(numCard(arNum(streakNow()), 'سلسلتك دلوقتي', 'أيام ورا بعض لحد النهاردة.'));
    g.appendChild(numCard(timeTxt(t), 'وقت التركيز المسجّل', 'بيتحسب من أول مرة تفتح وضع التركيز. التطبيق مش بيسجل وقت مذاكرة، فالرقم ده مابيرجعش لتاريخك القديم.', true));
    var pos = el('div', 'v-num wide'); pos.id = 'sz-vip-pos';
    pos.appendChild(el('b', null, '—'));
    pos.appendChild(el('span', null, 'مركزك بين اللي بيرفعوا تقدمهم'));
    pos.appendChild(el('em', null, 'مقارنة بعدد المحاضرات اللي خلّصتها بالتقدم اللي على السيرفر.'));
    g.appendChild(pos);
    if (fast) g.appendChild(numCard(fast.name, 'أسرع مادة خلصتها', 'في ' + daysTxt(fast.span) + ' — من أول محاضرة علّمتها لآخرها.', true));
    head.appendChild(g);
    b.appendChild(head);

    var share = el('button', 'v-cta', '\uD83D\uDCE4 شارك إنجازك');
    share.type = 'button';
    share.addEventListener('click', function () { doShare(share); });
    b.appendChild(share);

    var cs = el('div', 'v-sec');
    cs.appendChild(el('h3', null, 'شهادات المواد'));
    var comp = completed();
    if (!comp.length) {
      cs.appendChild(el('p', 'v-meta', 'لسه مفيش مادة خلصتها كلها. أول ما تخلّص مادة، شهادتها تظهر هنا.'));
      cs.querySelector('.v-meta').style.cssText = 'font-size:12px;color:#4a6572;line-height:1.8;margin:0';
    } else {
      comp.forEach(function (s) {
        var r = el('div', 'v-certrow');
        r.appendChild(el('span', null, SUBJ()[s.si] || ('مادة ' + (s.si + 1))));
        var bt = el('button', null, '\uD83C\uDF93 شهادة');
        bt.type = 'button';
        bt.addEventListener('click', function () { openCert(s.si); });
        r.appendChild(bt);
        cs.appendChild(r);
      });
    }
    b.appendChild(cs);

    var note = el('p', null, 'كل رقم هنا محسوب من بياناتك انت. مفيش رقم من عندنا، ومفيش حاجة عن أي طالب تاني.');
    note.style.cssText = 'font-size:11px;color:#6b8579;line-height:1.8;text-align:center;margin:4px 0 0';
    b.appendChild(note);

    fetch('./assets/progress.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var by = (d && d.by_id) || {}, tot = 0, ahead = 0, k;
      for (k in by) { tot++; if (((by[k] && by[k].done) || []).length > done) ahead++; }
      var pe = document.getElementById('sz-vip-pos');
      if (!pe || !tot) return;
      pe.querySelector('b').textContent = 'المركز ' + arNum(ahead + 1) + ' من ' + arNum(tot);
    }).catch(function () {});
  }
  function openPanel() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    renderPanel();
    try { history.pushState({ szVip: 1 }, '', '#/vip'); } catch (e) {}
  }

  /* ===== وضع التركيز ===== */
  function todayList() {
    var plan = {}, today = todayKey();
    try { plan = (window.__szPlanBuild && window.__szPlanBuild()) || {}; } catch (e) { plan = {}; }
    var L = LEC(), out = [], k;
    for (k in plan) { if (plan[k] === today && L[k] && !isDone(k)) out.push(k); }
    var X = EXAMS();
    out.sort(function (a, b) {
      var ea = X[L[a][0]] || '9999', eb = X[L[b][0]] || '9999';
      return (ea < eb ? -1 : ea > eb ? 1 : 0) || (L[a][0] - L[b][0]) || (L[a][1] - L[b][1]);
    });
    return out;
  }
  var focusKey = null, focusT0 = 0;
  function focusStart() { focusT0 = Date.now(); }
  function focusStop() {
    if (!focusT0) return;
    var add = Date.now() - focusT0; focusT0 = 0;
    if (add > 2000) lset(TIME, timeMs() + add);
  }
  function focusPanel() {
    var f = document.getElementById(FOCUS_ID);
    if (f) return f;
    f = document.createElement('div');
    f.id = FOCUS_ID;
    f.setAttribute('dir', 'rtl');
    f.innerHTML = '<div class="f-top"><button type="button" class="sz-d-back" id="sz-vip-fclose">\u2192 قفل</button><strong>وضع التركيز</strong></div>'
      + '<div class="f-box"><div class="f-sub" id="sz-vip-fsub"></div><h2 id="sz-vip-fttl"></h2><p class="f-meta" id="sz-vip-fmeta"></p><p class="f-meta" id="sz-vip-fhint"></p>'
      + '<button type="button" class="f-btn" id="sz-vip-fdone">خلصتها \u2713</button>'
      + '<button type="button" class="f-btn" id="sz-vip-fsum">افتح ملخصات المادة</button></div>';
    document.body.appendChild(f);
    f.querySelector('#sz-vip-fclose').addEventListener('click', function () { focusStop(); f.classList.remove('is-open'); });
    f.querySelector('#sz-vip-fsum').addEventListener('click', function () {
      var k = focusKey, L = LEC();
      if (!k || !L[k]) return;
      f.classList.remove('is-open');
      try { location.hash = '#/notes/s' + L[k][0]; } catch (e) {}
    });
    f.querySelector('#sz-vip-fdone').addEventListener('click', function () {
      if (focusKey) { markDone(focusKey); }
      nextFocus();
      focusStart();
    });
    return f;
  }
  function paintFocus(k) {
    var L = LEC(), X = EXAMS(), f = focusPanel();
    focusKey = k;
    if (!k) {
      f.querySelector('#sz-vip-fsub').textContent = '';
      f.querySelector('#sz-vip-fttl').textContent = 'خلصت نصيب النهاردة';
      f.querySelector('#sz-vip-fmeta').textContent = 'مفيش محاضرات فاضلة عليك النهاردة. ارتاح، أو راجع اللي خلصته.';
      f.querySelector('#sz-vip-fhint').textContent = '';
      f.querySelector('#sz-vip-fdone').style.display = 'none';
      f.querySelector('#sz-vip-fsum').style.display = 'none';
      return;
    }
    var si = L[k][0], ex = X[si] || '';
    f.querySelector('#sz-vip-fsub').textContent = SUBJ()[si] || 'مادة';
    f.querySelector('#sz-vip-fttl').textContent = L[k][2] || ('محاضرة ' + L[k][1]);
    var left = 0, tot = 0;
    allLectures().forEach(function (x) { if (x.si === si) { tot++; if (!isDone(x.key)) left++; } });
    f.querySelector('#sz-vip-fmeta').textContent = (ex ? ('امتحانك ' + arDate(ex) + ' · فاضل ' + daysTxt(daysTo(ex)) + '. ') : '') + 'فاضل في المادة ' + arNum(left) + ' من ' + arNum(tot) + '.';
    f.querySelector('#sz-vip-fhint').textContent = 'الشاشة فيها المحاضرة دي بس. علّمها خلصت وهتلاقي اللي بعدها على طول.';
    f.querySelector('#sz-vip-fdone').style.display = '';
    f.querySelector('#sz-vip-fsum').style.display = '';
  }
  function nextFocus() {
    var list = todayList();
    paintFocus(list.length ? list[0] : null);
  }
  function openFocus() {
    var f = focusPanel();
    f.classList.add('is-open');
    nextFocus();
    focusStart();
  }

  /* ===== صورة الشهادة وصورة الإنجاز ===== */
  function withFonts(fn) {
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('800 60px Tajawal, Tahoma'), document.fonts.load('400 30px Tajawal, Tahoma')]).then(fn, fn);
    } else fn();
  }
  function saveCanvas(c, name) {
    c.toBlob(function (blob) {
      if (!blob) return;
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], text: 'معسكرات المذاكرة' }).catch(function () {});
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    }, 'image/png');
  }
  function roundRect(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  function shareCanvas() {
    var L = allLectures(), done = 0;
    L.forEach(function (x) { if (isDone(x.key)) done++; });
    var days = studyDays().length, run = longestRun(studyDays()), st = streakNow();
    var W = 1080, H = 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.direction = 'rtl'; x.textAlign = 'center';
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#12603c'); g.addColorStop(.55, '#0b3322'); g.addColorStop(1, '#06180f');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var rg = x.createRadialGradient(W / 2, 380, 40, W / 2, 380, 560);
    rg.addColorStop(0, 'rgba(200,162,74,.30)'); rg.addColorStop(1, 'rgba(200,162,74,0)');
    x.fillStyle = rg; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 6; roundRect(x, 48, 48, W - 96, H - 96, 34); x.stroke();
    x.fillStyle = '#f0d68a'; x.font = '800 34px Tajawal, Tahoma, sans-serif';
    x.fillText('معسكرات المذاكرة', W / 2, 170);
    x.fillStyle = '#fff3c9'; x.font = '800 78px Tajawal, Tahoma, sans-serif';
    x.fillText(myName(), W / 2, 290);
    x.fillStyle = '#cfe9da'; x.font = '400 32px Tajawal, Tahoma, sans-serif';
    x.fillText('إنجازي لحد دلوقتي', W / 2, 360);
    x.fillStyle = '#fff3c9'; x.font = '800 190px Tajawal, Tahoma, sans-serif';
    x.fillText(arNum(st), W / 2, 600);
    x.fillStyle = '#f0d68a'; x.font = '800 40px Tajawal, Tahoma, sans-serif';
    x.fillText('يوم ورا بعض', W / 2, 670);
    var row = [[arNum(done), 'محاضرة خلصتها'], [arNum(days), 'يوم مذاكرة'], [arNum(run), 'أطول سلسلة']];
    var cw = (W - 200) / 3;
    row.forEach(function (r, i) {
      var cx = 100 + cw * i + cw / 2;
      x.fillStyle = 'rgba(255,255,255,.08)';
      roundRect(x, 100 + cw * i + 8, 760, cw - 16, 190, 22); x.fill();
      x.fillStyle = '#fff3c9'; x.font = '800 62px Tajawal, Tahoma, sans-serif';
      x.fillText(r[0], cx, 850);
      x.fillStyle = '#cfe9da'; x.font = '400 26px Tajawal, Tahoma, sans-serif';
      x.fillText(r[1], cx, 905);
    });
    var X = EXAMS(), near = null, si;
    for (si in X) {
      if (!X[si]) continue;
      var d = daysTo(X[si]);
      if (d < 0) continue;
      if (!near || d < near.d) near = { d: d, name: SUBJ()[+si] || '' };
    }
    if (near) {
      x.fillStyle = '#f0d68a'; x.font = '800 34px Tajawal, Tahoma, sans-serif';
      x.fillText('فاضل ' + daysTxt(near.d) + ' على ' + near.name, W / 2, 1050);
    }
    x.fillStyle = 'rgba(207,233,218,.75)'; x.font = '400 26px Tajawal, Tahoma, sans-serif';
    x.fillText(arDate(todayKey()), W / 2, 1170);
    return c;
  }
  function doShare(btn) {
    var o = btn.textContent;
    btn.textContent = 'بنجهّز الصورة…';
    withFonts(function () {
      try { saveCanvas(shareCanvas(), 'إنجازي.png'); } catch (e) {}
      btn.textContent = o;
    });
  }

  var certSi = null;
  function certPanel() {
    var p = document.getElementById(CERT_ID);
    if (p) return p;
    p = document.createElement('div');
    p.id = CERT_ID;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="c-card">'
      + '<svg class="c-seal" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="46" fill="none" stroke="#c8a24a" stroke-width="2.5"/>'
      + '<path d="M30 44h26a8 8 0 0 1 8 8v34a6 6 0 0 0-6-6H30z" fill="#c8a24a" opacity=".92"/>'
      + '<path d="M90 44H64a8 8 0 0 0-8 8v34a6 6 0 0 1 6-6h28z" fill="#c8a24a" opacity=".72"/>'
      + '<path d="M60 26l3.6 8.4 9.1.8-6.9 6 2.1 8.9L60 45.6l-7.9 4.5 2.1-8.9-6.9-6 9.1-.8z" fill="#c8a24a"/></svg>'
      + '<div class="c-k">شهادة إتمام</div><div class="c-n" id="sz-vip-cname"></div><div class="c-s" id="sz-vip-csub"></div>'
      + '<div class="c-line"></div><div class="c-m" id="sz-vip-cmeta"></div><div class="c-m" id="sz-vip-cdate"></div>'
      + '<div class="c-m" style="margin-top:10px;font-weight:800;color:#6b4a08">معسكرات المذاكرة</div></div>'
      + '<div class="c-btns"><button type="button" id="sz-vip-csave">\u2B07\uFE0F احفظها صورة</button><button type="button" id="sz-vip-cclose">\u2192 رجوع</button></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-vip-cclose').addEventListener('click', function () { p.classList.remove('is-open'); });
    p.querySelector('#sz-vip-csave').addEventListener('click', function () {
      var b = this, o = b.textContent;
      b.textContent = 'بنجهّز الصورة…';
      withFonts(function () { try { saveCanvas(certCanvas(), 'شهادة-' + (SUBJ()[certSi] || 'مادة') + '.png'); } catch (e) {} b.textContent = o; });
    });
    return p;
  }
  function certCanvas() {
    var s = subjectStat(certSi), name = SUBJ()[certSi] || ('مادة ' + (certSi + 1));
    var W = 1080, H = 1400, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.direction = 'rtl'; x.textAlign = 'center';
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f8ecc9');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 10; roundRect(x, 40, 40, W - 80, H - 80, 34); x.stroke();
    x.strokeStyle = 'rgba(200,162,74,.45)'; x.lineWidth = 3; roundRect(x, 68, 68, W - 136, H - 136, 24); x.stroke();
    x.strokeStyle = '#c8a24a'; x.lineWidth = 5;
    x.beginPath(); x.arc(W / 2, 250, 92, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#c8a24a';
    x.beginPath(); x.moveTo(W / 2 - 56, 214); x.lineTo(W / 2 - 6, 214); x.quadraticCurveTo(W / 2 + 8, 214, W / 2 + 8, 228);
    x.lineTo(W / 2 + 8, 316); x.quadraticCurveTo(W / 2 - 12, 306, W / 2 - 56, 310); x.closePath(); x.fill();
    x.globalAlpha = .72;
    x.beginPath(); x.moveTo(W / 2 + 56, 214); x.lineTo(W / 2 + 6, 214); x.quadraticCurveTo(W / 2 - 8, 214, W / 2 - 8, 228);
    x.lineTo(W / 2 - 8, 316); x.quadraticCurveTo(W / 2 + 12, 306, W / 2 + 56, 310); x.closePath(); x.fill();
    x.globalAlpha = 1;
    x.fillStyle = '#8a6a1e'; x.font = '800 34px Tajawal, Tahoma, sans-serif';
    x.fillText('شهادة إتمام', W / 2, 430);
    x.fillStyle = '#5d3f06'; x.font = '800 84px Tajawal, Tahoma, sans-serif';
    x.fillText(myName(), W / 2, 560);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(240, 620); x.lineTo(W - 240, 620); x.stroke();
    x.fillStyle = '#3a2b0d'; x.font = '800 46px Tajawal, Tahoma, sans-serif';
    x.fillText(name.length > 34 ? name.slice(0, 34) + '…' : name, W / 2, 710);
    x.fillStyle = '#6b5a2c'; x.font = '400 32px Tajawal, Tahoma, sans-serif';
    x.fillText('خلّص كل محاضرات المادة (' + arNum(s.n) + ' محاضرة)', W / 2, 790);
    x.fillText(s.last ? ('تاريخ الإتمام: ' + fmtDay(new Date(s.last))) : ('صدرت في: ' + fmtDay(new Date())), W / 2, 860);
    x.fillStyle = '#6b4a08'; x.font = '800 40px Tajawal, Tahoma, sans-serif';
    x.fillText('معسكرات المذاكرة', W / 2, 1130);
    return c;
  }
  function openCert(si) {
    certSi = si;
    var s = subjectStat(si), p = certPanel();
    p.querySelector('#sz-vip-cname').textContent = myName();
    p.querySelector('#sz-vip-csub').textContent = SUBJ()[si] || '';
    p.querySelector('#sz-vip-cmeta').textContent = 'خلّص كل محاضرات المادة (' + arNum(s.n) + ' محاضرة)';
    p.querySelector('#sz-vip-cdate').textContent = s.last ? ('تاريخ الإتمام: ' + fmtDay(new Date(s.last))) : ('صدرت في: ' + fmtDay(new Date()));
    p.classList.add('is-open');
  }

  inject();
  function boot() {
    try { setGold(!!ls(GOLD, 0)); } catch (e) {}
    buildRow();
    [700, 1600, 3000, 5000, 8000].forEach(function (ms) { setTimeout(buildRow, ms); });
    setInterval(buildRow, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* للاختبار بس */
  window.__szVip = {
    open: openPanel, focus: openFocus, cert: openCert, share: shareCanvas, certCanvas: certCanvas,
    gold: setGold, stats: function () {
      var L = allLectures(), d = 0;
      L.forEach(function (x) { if (isDone(x.key)) d++; });
      return { lectures: L.length, done: d, days: studyDays().length, longest: longestRun(studyDays()), answers: answers(), completed: completed().map(function (s) { return SUBJ()[s.si]; }) };
    }
  };
})();
