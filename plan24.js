/* ===== خطة الـ٢٤ ساعة =====
   بتظهر على الرئيسية لما يكون فيه امتحان بكرة.
   بتتبني من بيانات التطبيق: المحاضرات اللي مش خلصت، غلطات البنك، غلطات أسئلة المحاضرات، وصفحة المادة. */
(function () {
  var TICK = 'camps3.plan24.v1';
  var CARD_ID = 'sz-plan24-card', SHEET_ID = 'sz-plan24-sheet';

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }
  function todayKey() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  }
  function shift(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  /* دلوقتي: الوقت الحقيقي، أو وقت المعاينة لو اتحط. */
  function nowMs() { return window.__szPlan24Now ? Date.parse(window.__szPlan24Now) : Date.now(); }
  /* ميعاد الامتحان: تاريخ + ساعة البداية والنهاية لو معروفين للتطبيق. */
  function examTimes(iso, k) {
    var t = (window.__szExams && window.__szExams.TIMES) ? window.__szExams.TIMES[k] : null;
    if (!t || !t[0]) return null;
    var st = Date.parse(iso + 'T' + t[0] + ':00'), en = Date.parse(iso + 'T' + (t[1] || t[0]) + ':00');
    if (isNaN(st) || isNaN(en) || en <= st) return null;
    return { start: st, end: en };
  }
  /* لو مفيش ساعة متسجلة للامتحان: بنعتبره بيبدأ أول اليوم (السلوك القديم). */
  function examStartMs(iso) { return Date.parse(iso + 'T00:00:00'); }
  /* الكارت بيفتح من ٢٤ ساعة قبل الامتحان، ويفضل لحد آخر يوم الامتحان. */
  function pickExam() {
    var ex = window.__szExams; if (!ex) return null;
    var now = nowMs(), best = null;
    for (var i in ex.EXAMS) {
      var iso = ex.EXAMS[i], tt = examTimes(iso, i);
      var start = tt ? tt.start : examStartMs(iso);
      var to = tt ? tt.end : (start + 24 * 3600000);
      /* الكارت بيفتح من أول اليوم اللي قبل الامتحان (نص الليل)، ويفضل لحد آخر الامتحان. */
      var from = examStartMs(iso) - 24 * 3600000;
      if (now >= from && now < to && (!best || start < best.start)) best = { k: +i, iso: iso, start: start, end: to, from: from, to: to };
    }
    return best;
  }
  function arDate(iso) {
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(Date.parse(iso + 'T12:00:00Z'))); }
    catch (e) { return iso; }
  }

  var CSS = ''
  + 'body.szc-open main.file-card>#sz-plan24-card{order:4}'
  + '#sz-plan24-card{background:#fff;border:1px solid #d7e6dd;border-radius:16px;padding:12px;margin:0 0 12px;box-shadow:0 10px 24px rgba(15,61,45,.08)}'
  + 'html[data-sz-theme="dark"] #sz-plan24-card{background:#12241d;border-color:#25463a;box-shadow:0 12px 26px rgba(0,0,0,.4)}'
  + '.p24-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}'
  + '.p24-h strong{font-size:14.5px;font-weight:800;color:#0f5132}'
  + 'html[data-sz-theme="dark"] .p24-h strong{color:#7ee2b8}'
  + '.p24-h .p24-n{font-size:11px;font-weight:700;color:#4a6572;background:#eef6f1;border-radius:99px;padding:3px 9px}'
  + 'html[data-sz-theme="dark"] .p24-h .p24-n{color:#9fb5ab;background:#1b3229}'
  + '.p24-bar{height:7px;border-radius:99px;background:#e7f0ea;overflow:hidden;margin:0 0 6px}'
  + 'html[data-sz-theme="dark"] .p24-bar{background:#1b3229}'
  + '.p24-bar i{display:block;height:100%;border-radius:99px;background:#0f5132;transition:width .25s}'
  + 'html[data-sz-theme="dark"] .p24-bar i{background:#7ee2b8}'
  + '.p24-cd{display:inline-block;font-size:11.5px;font-weight:800;color:#0f5132;background:#eaf6ef;border-radius:99px;padding:4px 10px;margin:0 0 8px}'
  + 'html[data-sz-theme="dark"] .p24-cd{color:#8ef0c6;background:#163328}'
  + '.p24-cd-sheet{display:block;text-align:center;margin:0 0 10px}'
  + '.p24-meta{font-size:11.5px;color:#4a6572;margin:0 0 10px}'
  + 'html[data-sz-theme="dark"] .p24-meta{color:#9fb5ab}'
  + '.p24-btn{width:100%;min-height:44px;border:0;border-radius:12px;background:#0f5132;color:#fff;font:inherit;font-size:13px;font-weight:800;cursor:pointer}'
  + 'html[data-sz-theme="dark"] .p24-btn{background:#1d8a6b}'
  + '#sz-plan24-sheet{position:fixed;inset:0;z-index:9999;background:rgba(6,20,15,.55);display:flex;align-items:flex-end;justify-content:center}'
  + '#sz-plan24-sheet[hidden]{display:none}'
  + '.p24-panel{direction:rtl;background:#fff;border-radius:20px 20px 0 0;width:100%;max-width:520px;max-height:88vh;overflow:auto;padding:16px 14px calc(20px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.25)}'
  + 'html[data-sz-theme="dark"] .p24-panel{background:#0d1c16}'
  + '.p24-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:0 0 4px}'
  + '.p24-sh strong{display:block;font-size:17px;font-weight:800;color:#0f5132}'
  + 'html[data-sz-theme="dark"] .p24-sh strong{color:#7ee2b8}'
  + '.p24-sh span{display:block;font-size:12px;color:#4a6572;margin-top:2px}'
  + 'html[data-sz-theme="dark"] .p24-sh span{color:#9fb5ab}'
  + '.p24-x{flex:0 0 auto;width:34px;height:34px;border-radius:10px;border:1px solid #d7e6dd;background:#f7faf8;color:#0f5132;font-size:15px;cursor:pointer}'
  + 'html[data-sz-theme="dark"] .p24-x{background:#16281f;border-color:#25463a;color:#7ee2b8}'
  + '.p24-lead{font-size:12.5px;line-height:1.7;color:#4a6572;margin:6px 0 12px}'
  + 'html[data-sz-theme="dark"] .p24-lead{color:#9fb5ab}'
  + '.p24-row{direction:rtl;display:flex;align-items:flex-start;gap:10px;padding:10px;border:1px solid #e3ede7;border-radius:14px;margin:0 0 9px;cursor:pointer}'
  + 'html[data-sz-theme="dark"] .p24-row{border-color:#20392e;background:#102019}'
  + '.p24-row.on{background:#f2f8f4;border-color:#bfe0cf}'
  + 'html[data-sz-theme="dark"] .p24-row.on{background:#14291f;border-color:#2f6b52}'
  + '.p24-row input{position:absolute;opacity:0;pointer-events:none}'
  + '.p24-box{flex:0 0 auto;width:22px;height:22px;border-radius:7px;border:2px solid #b9cfc3;display:flex;align-items:center;justify-content:center;font-size:13px;color:transparent;margin-top:2px}'
  + 'html[data-sz-theme="dark"] .p24-box{border-color:#3a5c4d}'
  + '.p24-row.on .p24-box{background:#0f5132;border-color:#0f5132;color:#fff}'
  + 'html[data-sz-theme="dark"] .p24-row.on .p24-box{background:#7ee2b8;border-color:#7ee2b8;color:#06251a}'
  + '.p24-t{flex:1 1 auto;min-width:0}'
  + '.p24-t b{display:block;font-size:10.5px;font-weight:800;color:#7d9a8c;letter-spacing:.3px;margin:0 0 2px}'
  + '.p24-t strong{display:block;font-size:13.5px;font-weight:800;color:#12352a;line-height:1.45}'
  + 'html[data-sz-theme="dark"] .p24-t strong{color:#e6f4ec}'
  + '.p24-t span{display:block;font-size:12px;color:#4a6572;line-height:1.6;margin-top:3px}'
  + 'html[data-sz-theme="dark"] .p24-t span{color:#9fb5ab}'
  + '.p24-row.on .p24-t{opacity:.55}'
  + '.p24-foot{font-size:11px;color:#7d9a8c;line-height:1.7;margin:10px 2px 0;text-align:center}'
  + '.p24-acts{display:flex;gap:6px;margin:9px 0 0}'
  + '.p24-open{border:1px solid #bfe0cf;background:#fff;color:#0f5132;font:inherit;font-size:12px;font-weight:800;padding:9px 14px;border-radius:10px;cursor:pointer}'
  + 'html[data-sz-theme="dark"] .p24-open{background:#16281f;border-color:#2f6b52;color:#7ee2b8}'
  + '#sz-plan24-view{position:fixed;inset:0;z-index:10000;background:#0b1a14;display:flex;flex-direction:column}'
  + '.p24-vh{direction:rtl;display:flex;align-items:center;gap:10px;padding:10px 12px;background:#0f5132;color:#fff;font-family:inherit}'
  + '.p24-vh strong{font-size:13.5px;font-weight:800}'
  + '.p24-vb{margin-inline-start:auto;border:0;border-radius:10px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:12.5px;font-weight:800;padding:9px 12px;cursor:pointer}'
  + '.p24-vf{flex:1 1 auto;width:100%;border:0;background:#fff}'
  + '.p24-empty{font-size:13px;line-height:1.8;color:#4a6572;background:#f7faf8;border:1px dashed #cfe0d6;border-radius:14px;padding:12px}'
  + 'html[data-sz-theme="dark"] .p24-empty{background:#102019;border-color:#2b4a3d;color:#9fb5ab}';

  function style() {
    if (document.getElementById('sz-plan24-css')) return;
    var s = document.createElement('style'); s.id = 'sz-plan24-css'; s.textContent = CSS; document.head.appendChild(s);
  }


  /* ---------- خطة الأخلاقيات الثابتة (٧ خطوات) ----------
     صابر طلب خطة قابلة للتنفيذ: كل خطوة مدتها، واللي يتعمله، وزرار يفتح
     المحتوى الصح جوه التطبيق، وعلامة «خلصت». التقدم بالخطوات مش بالوقت. */
  var FIXED = [
    { id: 'mm1', dur: 'ساعة', title: 'المايند ماب كاملة',
      sub: 'قراءة وفهم مش حفظ. افتح الخريطة، اسحب وكبّر على كل فرع، ولو حاجة مش داخلة دماغك اقفلها وارجعلها في الآخر.',
      page: './mindnight.html?s=ethics', pageTitle: 'خريطة الأخلاقيات' },
    { id: 'top50', dur: 'ساعتين', title: 'أهم ٥٠ سؤال',
      sub: 'حل الـ٥٠. كل غلطة اضغط «ليه؟» واقرا التفسير قبل ما تكمل — الغلطة من غير تفسير مش هتفيدك.',
      page: './top50.html?s=ethics', pageTitle: 'أهم ٥٠ سؤال' },
    { id: 'pymcq', dur: 'ساعتين', title: 'بنك السنة اللي فاتت — ١١٢ اختياري',
      sub: 'حلهم كلهم من غير ما تفتح الإجابة الأول. أي سؤال تغلط فيه بيتسجل ويروح لوحده لخطوة «أخطائي».',
      page: './pastyear.html?s=ethics&sec=mcq', pageTitle: 'بنك السنة اللي فاتت' },
    { id: 'pyrest', dur: 'ساعة ونص', title: '٤٨ صح وغلط + ٣٠ تعريف + ١٧ قايمة',
      sub: 'بدّل من الشرايط اللي فوق: صح وغلط، بعدين تعريفات، بعدين قوايم. القوايم اقراها بصوت عالي مرة واحدة.',
      page: './pastyear.html?s=ethics&sec=tf', pageTitle: 'صح وغلط + تعريفات + قوايم' },
    { id: 'mist', dur: 'ساعة', title: 'الأخطاء بس',
      sub: 'كل اللي غلطت فيه من أهم ٥٠ والبنك، مجمّع في ليستة واحدة — حلهم تاني من غير ما تبص على الإجابة.',
      page: './ethics-mistakes.html', pageTitle: 'أخطائي' },
    { id: 'sleep', dur: '٧ ساعات', title: 'نوم',
      sub: 'اقفل الموبايل ونام. النوم هو اللي بيثبّت اللي قرأته — السهر مش هيزوّد حاجة.',
      page: null },
    { id: 'morn', dur: 'الصبح قبل الامتحان', title: 'المايند ماب مرة أخيرة + المقالي',
      sub: 'مرور سريع على الخريطة من غير توقف، وبعدين ٨ أسئلة مقالية من أهم ٥٠: اقرا السؤال واكتب النقط في دماغك.',
      page: './top50.html?s=ethics&sec=ess', pageTitle: 'المايند ماب + المقالي' }
  ];

  var VIEW_ID = 'sz-plan24-view';
  function openPage(file, title) {
    if (!file) return;
    var v = document.getElementById(VIEW_ID);
    if (v) v.remove();
    v = document.createElement('div');
    v.id = VIEW_ID;
    v.innerHTML = '<div class="p24-vh"><button class="p24-vb" type="button">→ رجوع</button><strong>' + (title || '') + '</strong></div>'
      + '<iframe class="p24-vf" src="' + file + '" title="' + (title || '') + '"></iframe>';
    document.body.appendChild(v);
    v.querySelector('.p24-vb').addEventListener('click', function () { v.remove(); });
  }

  /* ---------- بناء الخطة من بيانات التطبيق ---------- */
  function buildData(cb) {
    var ex = window.__szExams;
    if (!ex) return cb(null);
    var pick = pickExam();
    if (!pick) return cb(null);
    var k = pick.k, examISO = pick.iso;
    var subjectName = ex.SUBJ[k];
    var now = nowMs();
    var hoursLeft = Math.max(0, Math.round((pick.start - now) / 3600000));
    var inExam = now >= pick.start;

    Promise.all([
      fetch('./assets/summaries.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch('./assets/qbank.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (res) {
      var sums = res[0], qb = res[1];
      var sub = null;
      if (sums && sums.subjects) {
        sub = sums.subjects.filter(function (s) { return s.name === subjectName; })[0]
           || sums.subjects.filter(function (s) { return ex.CODES && s.code === ex.CODES[k]; })[0]
           || sums.subjects[k] || null;
      }
      var lectures = (sub && sub.items) || [];
      /* خطة ثابتة (٧ خطوات) لكل مادة: نفس الشكل، والمحتوى على حسب اللي موجود
         للمادة فعلاً — مفيش خطوة بتوعد بحاجة مش موجودة. */
      if (sub) {
        var QIDM = { nursing: 'fund', physiology: 'physio', anatomy: 'anat', micro: 'micro', ethics: 'ethics', english: 'english', biochem: 'biochem' };
        var qid2 = QIDM[sub.id] || sub.id;
        var qsubIdx = -1, qsubj = null;
        if (qb && qb.subjects) {
          for (var qi = 0; qi < qb.subjects.length; qi++) { if (qb.subjects[qi].id === qid2) { qsubIdx = qi; qsubj = qb.subjects[qi]; break; } }
        }
        var mcqN = 0;
        if (qsubj && qsubj.q) qsubj.q.forEach(function (q) { if (q.k === 'mcq') mcqN++; });
        var onepageFile = (sub.onepage && sub.onepage.file) ? './' + sub.onepage.file.replace(/^\.\//, '') : '';
        /* الملفات الناقصة بيرجع لها index.html بستاتس 200، فبنحكم على المحتوى مش على الكود */
        Promise.all([
          fetch('./assets/top50-' + qid2 + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { return !!(j && Array.isArray(j.items) && j.items.length); }).catch(function () { return false; }),
          fetch('./assets/pastyear-' + qid2 + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { return !!(j && j.counts && Array.isArray(j.mcq)); }).catch(function () { return false; }),
          fetch('./assets/essay-' + qid2 + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { return !!(j && Array.isArray(j.items) && j.items.length); }).catch(function () { return false; })
        ]).then(function (ok) {
          var hasT50 = ok[0], hasPY = ok[1], hasEssay = ok[2];
          var mapPage = './mindnight.html?s=' + encodeURIComponent(sub.id);
          var blocks = [];
          blocks.push({ id: 'mm1', dur: 'ساعة', title: 'المايند ماب كاملة',
            sub: 'قراءة وفهم مش حفظ. افتح الخريطة، اسحب وكبّر على كل فرع، واقفل اللي مش داخل دماغك وارجعله في الآخر.',
            page: mapPage, pageTitle: 'خريطة المادة' });
          if (hasT50) {
            blocks.push({ id: 'top50', dur: 'ساعتين', title: 'أهم ٥٠ سؤال',
              sub: 'حل الـ٥٠. كل غلطة اضغط «ليه؟» واقرا التفسير قبل ما تكمل — الغلطة من غير تفسير مش هتفيدك.',
              page: './top50.html?s=' + qid2, pageTitle: 'أهم ٥٠ سؤال' });
          } else {
            blocks.push({ id: 'bank1', dur: 'ساعتين', title: 'بنك أسئلة المادة',
              sub: 'حل أسئلة البنك بالترتيب. أي سؤال تغلط فيه بيروح لوحده لخطوة «الأخطاء».',
              route: '#/bank/s' + (qsubIdx >= 0 ? qsubIdx : 0) });
          }
          if (hasPY) {
            blocks.push({ id: 'pymcq', dur: 'ساعتين', title: 'بنك السنة اللي فاتت — اختياري',
              sub: 'حل الاختياري كله من غير ما تفتح الإجابة الأول. اللي تغلط فيه بيتسجل ويروح لخطوة «الأخطاء».',
              page: './pastyear.html?s=' + qid2 + '&sec=mcq', pageTitle: 'بنك السنة اللي فاتت' });
            blocks.push({ id: 'pyrest', dur: 'ساعة ونص', title: 'صح وغلط + تعريفات + قوايم',
              sub: 'بدّل من الشرايط اللي فوق: صح وغلط، بعدين تعريفات، بعدين قوايم. القوايم اقراها بصوت عالي مرة واحدة.',
              page: './pastyear.html?s=' + qid2 + '&sec=tf', pageTitle: 'صح وغلط + تعريفات + قوايم' });
          } else if (onepageFile) {
            blocks.push({ id: 'onepage', dur: 'ساعة ونص', title: 'صفحة المادة في ورقة واحدة',
              sub: 'مرور سريع على أهم النقط والأرقام في المادة قبل ما تحل.',
              page: onepageFile, pageTitle: 'ملخص المادة' });
          }
          blocks.push({ id: 'mist', dur: 'ساعة', title: 'الأخطاء بس',
            sub: 'كل اللي غلطت فيه من البنك وأسئلة المحاضرات، مجمّع في ليستة واحدة — حلهم تاني من غير ما تبص على الإجابة.',
            page: './ethics-mistakes.html?s=' + qid2, pageTitle: 'أخطائي' });
          blocks.push({ id: 'sleep', dur: '٧ ساعات', title: 'نوم',
            sub: 'اقفل الموبايل ونام. النوم هو اللي بيثبّت اللي قرأته — السهر مش هيزوّد حاجة.', page: null });
          blocks.push({ id: 'morn', dur: 'الصبح قبل الامتحان', title: (hasT50 || hasEssay) ? 'المايند ماب مرة أخيرة + المقالي' : 'المايند ماب مرة أخيرة',
            sub: hasT50 ? 'مرور سريع على الخريطة من غير توقف، وبعدين الأسئلة المقالية: اقرا السؤال واكتب النقط في دماغك.'
                        : 'مرور سريع على الخريطة من غير توقف، وبعدين نظرة على أهم النقط اللي في صفحة المادة.',
            page: hasEssay ? ('./essay.html?s=' + qid2) : (hasT50 ? ('./top50.html?s=' + qid2 + '&sec=ess') : mapPage),
            pageTitle: hasEssay ? 'المايند ماب + المقالي' : (hasT50 ? 'المايند ماب + المقالي' : 'خريطة المادة') });
          cb({
            k: k, subject: subjectName, examISO: examISO,
            start: pick.start, hoursLeft: hoursLeft, inExam: inExam,
            fixed: true, blocks: blocks
          });
        });
        return;
      }
      var doneMap = ls('camps2.done.v1', {}) || {};
      var lectureKey = function (n) { return 'L' + k + '-' + n; };
      var undone = lectures.filter(function (l) {
        if (doneMap[lectureKey(l.lec)]) return false;
        return true;
      });

      /* غلطات البنك: البنك مقسوم كويزات، كل كويز = محاضرة بمدى أرقام أسئلتها (quizzes[].r) */
      var misByLec = {}, misTotal = 0, qsub = null;
      if (qb && qb.subjects) {
        qsub = qb.subjects.filter(function (s) { return (sub && s.id === sub.id) || s.name === subjectName; })[0]
            || qb.subjects.filter(function (s) { return sub && s.code === sub.code; })[0] || qb.subjects[k] || null;
      }
      function lecOfQ(n) {
        if (!qsub || !qsub.quizzes) return null;
        for (var i = 0; i < qsub.quizzes.length; i++) {
          var rr = qsub.quizzes[i].r || [];
          for (var j = 0; j < rr.length; j++) { if (n >= rr[j][0] && n <= rr[j][1]) return i; }
        }
        return null;
      }
      if (qsub && qsub.q) {
        var dm = ls('sz.qbank.done.v1', {}) || {};
        qsub.q.forEach(function (q) {
          if (dm[qsub.dp + q.n] !== 'w') return;
          misTotal++;
          var li = lecOfQ(q.n);
          if (li != null) misByLec[li] = (misByLec[li] || 0) + 1;
        });
      }
      var lecq = (ls('camps3.lecq.mist.v1', {}) || {})[sub && sub.id] || [];

      /* اسم المحاضرة من كويز البنك، ومن غير كلمة «المحاضرة X:» */
      function quizName(li) {
        var q = qsub && qsub.quizzes && qsub.quizzes[li];
        if (!q) return null;
        return String(q.n || '').replace(/^المحاضرة\s*[٠-٩0-9]+\s*[:：]\s*/, '');
      }
      function titleOf(n) {
        var hit = lectures.filter(function (l) { return String(l.lec) === String(n); })[0];
        return hit ? (hit.ar || hit.title) : null;
      }

      var blocks = [];
      /* ١) المحاضرات اللي فيها غلطات — الأولوية الأعلى */
      var misLecs = Object.keys(misByLec).map(function (l) { return { li: +l, n: misByLec[l] }; })
        .sort(function (a, b) { return b.n - a.n; });
      misLecs.forEach(function (m) {
        var lecNo = m.li + 1;
        var t = quizName(m.li) || titleOf(lecNo);
        if (!t) return;
        var undoneHere = undone.some(function (l) { return String(l.lec) === String(lecNo); });
        blocks.push({
          id: 'mis-' + lecNo,
          title: 'غلطاتك في محاضرة ' + lecNo + ' — ' + t,
          sub: 'راجع المحاضرة وحل تاني ' + arNum(m.n) + ' أسئلة غلط' + (undoneHere ? ' (والمحاضرة نفسها لسه مش متعلّمة)' : '')
        });
      });
      /* ٢) المحاضرات اللي مش خلصت */
      undone.forEach(function (l) {
        if (misByLec[String(l.lec - 1)]) return;   /* اتغطت فوق */
        blocks.push({ id: 'lec-' + l.lec, title: 'محاضرة ' + l.lec + ' — ' + (l.ar || l.title), sub: 'مش متعلّمة خلصت · اقرا ملخصها وحل أسئلتها' });
      });
      /* ٢.٥) غلطات أسئلة المحاضرات (من غير ربط بمحاضرة معيّنة) */
      if (lecq.length) {
        blocks.push({ id: 'lecq', title: 'غلطات أسئلة المحاضرات', sub: arNum(lecq.length) + ' أسئلة غلطت فيهم في «امتحن نفسك» — افتح المحاضرة وحل تاني' });
      }
      /* ٣) آخر ساعة: صفحة المادة لو موجودة */
      var hasOnePage = !!(sub && sub.id === 'ethics');
      if (hasOnePage) blocks.push({ id: 'onepage', title: 'آخر ساعة: صفحة الأخلاقيات في صفحة واحدة', sub: 'اقرا الصفحة والأرقام اللي في آخرها قبل ما تدخل' });
      else blocks.push({ id: 'review', title: 'آخر ساعة: راجع ملخصات المحاضرات', sub: 'أسرع مرور على العناوين والنقط اللي فوق في كل ملخص' });

      blocks = blocks.slice(0, 9);

      cb({
        k: k, subject: subjectName, examISO: examISO,
        start: pick.start, hoursLeft: hoursLeft, inExam: inExam,
        lectures: lectures.length, undone: undone.length,
        misTotal: misTotal, blocks: blocks,
        noLectures: lectures.length === 0
      });
    });
  }

  /* ---------- الرسم ---------- */
  function ticks(examISO) { var t = ls(TICK, {}) || {}; return (t[examISO] && typeof t[examISO] === 'object') ? t[examISO] : {}; }
  function setTick(examISO, id, on) { var t = ls(TICK, {}) || {}; if (!t[examISO]) t[examISO] = {}; if (on) t[examISO][id] = 1; else delete t[examISO][id]; lss(TICK, t); }

  /* العدّاد: فاضل قد إيه على الامتحان، وبعد ما يبدأ بيقول إنه النهاردة. */
  function countdown(d) {
    if (d.inExam) return 'الامتحان النهاردة — خد اللي فاضل وادخل';
    var h = d.hoursLeft;
    if (h <= 0) return 'الامتحان على الأبواب';
    if (h === 1) return 'فاضل ساعة واحدة على الامتحان';
    if (h === 2) return 'فاضل ساعتين على الامتحان';
    return 'فاضل ' + arNum(h) + ' ساعة على الامتحان';
  }

  function renderCard(d) {
    var old = document.getElementById(CARD_ID); if (old) old.remove();
    var t = ticks(d.examISO);
    var doneN = d.blocks.filter(function (b) { return t[b.id]; }).length;
    var card = document.createElement('div');
    card.id = CARD_ID;
    var unit = d.fixed ? 'خطوات' : 'ساعات';
    var headTxt = d.fixed ? '⚡ خطة آخر ٢٤ ساعة' : ('⚡ ' + (d.hoursLeft > 24 && !d.inExam ? 'خطة آخر يوم' : 'خطة 24 ساعة'));
    card.innerHTML = '<div class="p24-h"><strong>' + headTxt + '</strong><span class="p24-n">' + (d.inExam ? 'امتحان النهاردة' : 'امتحان بكرة') + '</span></div>'
      + '<div class="p24-cd">' + countdown(d) + '</div>'
      + '<div class="p24-bar"><i style="width:' + (d.blocks.length ? Math.round(doneN / d.blocks.length * 100) : 0) + '%"></i></div>'
      + '<div class="p24-meta">' + d.subject + ' · ' + arDate(d.examISO) + ' · خلصت ' + arNum(doneN) + ' من ' + arNum(d.blocks.length) + ' ' + unit + '</div>'
      + '<button class="p24-btn" type="button">افتح الخطة</button>';
    card.querySelector('.p24-btn').addEventListener('click', function () { openSheet(d); });
    var host = document.querySelector('main.file-card');
    if (host) {
      var anchor = host.querySelector('.cp-tabs');
      if (anchor && anchor.parentNode === host) host.insertBefore(card, anchor);
      else host.appendChild(card);
    }
  }

  function openSheet(d) {
    var s = document.getElementById(SHEET_ID);
    if (s) s.remove();
    s = document.createElement('div');
    s.id = SHEET_ID;
    var rows = '';
    if (d.noLectures) {
      rows = '<div class="p24-empty">المادة دي مفيهاش محاضرات في التطبيق، فمش هقدر أبنيلك خطة من غير ما أخترع. نزّل ملخصاتها الأول.</div>';
    } else {
      var t = ticks(d.examISO);
      d.blocks.forEach(function (b, i) {
        var on = !!t[b.id];
        var openBtn = (b.page || b.route) ? '<span class="p24-acts"><button class="p24-open" type="button" data-open="' + i + '">افتح</button></span>' : '';
        rows += '<div class="p24-row' + (on ? ' on' : '') + '" data-id="' + b.id + '">'
          + '<span class="p24-box">✓</span>'
          + '<span class="p24-t"><b>' + (b.dur || ('الساعة ' + arNum(i + 1))) + '</b><strong>' + b.title + '</strong><span>' + b.sub + '</span>' + openBtn + '</span></div>';
      });
      if (!d.blocks.length) {
        rows = '<div class="p24-empty">مفيش محاضرات ناقصة ولا غلطات في المادة دي — مفيش خطة تتعمل، راجع بسرعة ونام بدري.</div>';
      }
    }
    s.innerHTML = '<div class="p24-panel">'
      + '<div class="p24-sh"><div><strong>' + (d.fixed ? 'خطة آخر ٢٤ ساعة' : 'خطة 24 ساعة') + '</strong><span>' + d.subject + ' · امتحانك ' + arDate(d.examISO) + '</span></div><button class="p24-x" type="button">✕</button></div>'
      + '<p class="p24-lead">' + (d.blocks.length ? (d.fixed ? arNum(d.blocks.length) + ' خطوات بالترتيب. كل خطوة ليها زرار يفتح المحتوى، وعلّم «خلصت» أول ما تخلصها.' : arNum(d.blocks.length) + ' ساعات، أهم حاجة الأول. علّم على كل ساعة تخلصها.') : '') + '</p>'
      + '<p class="p24-cd p24-cd-sheet">' + countdown(d) + '</p>'
      + rows
      + '<p class="p24-foot">الخطة من بياناتك: المحاضرات اللي مش متعلّمة خلصت، وغلطاتك في بنك الأسئلة وأسئلة المحاضرات.</p>'
      + '</div>';
    document.body.appendChild(s);
    s.querySelector('.p24-x').addEventListener('click', function () { s.remove(); });
    s.addEventListener('click', function (e) { if (e.target === s) s.remove(); });
    s.querySelectorAll('.p24-row').forEach(function (row) {
      row.addEventListener('click', function (e) {
        e.preventDefault();
        var id = row.getAttribute('data-id');
        var on = !row.classList.contains('on');
        row.classList.toggle('on', on);
        setTick(d.examISO, id, on);
        renderCard(d);
      });
    });
    s.querySelectorAll('.p24-open').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var b = d.blocks[+btn.getAttribute('data-open')];
        if (!b) return;
        if (b.page) { openPage(b.page, b.pageTitle || b.title); return; }
        if (b.route) {
          var sh = document.getElementById(SHEET_ID); if (sh) sh.remove();
          try { (window.top || window).location.href = './index.html' + b.route; }
          catch (err) { location.href = './index.html' + b.route; }
        }
      });
    });
  }

  var tries = 0;
  function run() {
    style();
    /* بيانات الامتحانات بتوصل بعد السكريبت، فبنستنى شوية بدل ما نطلع من غير كارت */
    if (!window.__szExams && tries < 40) { tries++; setTimeout(run, 400); return; }
    buildData(function (d) {
      if (!d) { if (tries < 40) { tries++; setTimeout(run, 800); } return; }
      renderCard(d);
      window.__szPlan24 = { data: d, open: function () { openSheet(d); } };
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
