/* ===== مجموعة مذاكرة — تاب واحد فيه الجلسة والتاسكات والترتيب =====
   المؤقت والتاسكات على الجهاز نفسه، ودقايق المذاكرة بتتبعت لحساب الطالب على السيرفر
   (نفس نقطة التحقق بتاعة التطبيق) عشان الترتيب يتحسب من دقايق حقيقية مش تقديرات.
   مفيش دقيقة بتتكتب من غير مؤقت شغال فعلاً، ومفيش اسم بيتخمّن: الطالب بيكتبه بنفسه أول مرة. */
(function () {
  'use strict';
  if (window.__szStudyLoaded) return;
  window.__szStudyLoaded = 1;

  var AUTH = 'https://camps-auth.sabercamps-auth.workers.dev';
  var SESS = 'camps3.sess.v1', TASKS = 'camps3.tasks.v1', MINS = 'camps3.mins.v1', Q = 'camps3.minq.v1';
  var MEM = 'camps3.member.v1', VIS = 'camps3.visitor.v1', CAMPS = 'camps3.camps.v1', NAME = 'camps3.study.name.v1';
  var PANEL = 'sz-study-panel', TAB = 'sz-sec-study';
  var DUA_BEFORE = 'رب اشرح لي صدري ويسر لي أمري، اللهم انفعني بما علمتني وعلمني ما ينفعني';
  var DUA_AFTER = 'اللهم إني أستودعك ما قرأت وما حفظت وما تعلمت، فرده إليّ عند حاجتي إليه';
  var CAP = 3 * 3600;            /* أقصى حاجة تتسجل من فتحة واحدة: ٣ ساعات */
  var tickT = 0, pingT = 0, sending = false, rankData = null, rankView = 'total', rankBusy = false, liveN = null;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function js(k, d) { try { var v = JSON.parse(ls(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function w(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }
  function todayISO() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  function dayISO(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
  function uid() { return 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  function who() {
    var m = js(MEM, null), v = js(VIS, null);
    var a = (m && m.code) ? m : ((v && v.code) ? v : null);
    if (!a) return null;
    return { code: String(a.code), name: String(a.name || ''), id: String(a.id || '') };
  }
  function myName() { return String(ls(NAME) || '').trim(); }
  function setName(n) { try { localStorage.setItem(NAME, String(n).trim().slice(0, 40)); } catch (e) {} }
  function myCamp() {
    var st = js(CAMPS, null);
    if (!st || !st.list || !st.list.length) return '';
    var act = null, i;
    for (i = 0; i < st.list.length; i++) { if (st.list[i] && st.list[i].id === st.active) act = st.list[i]; }
    if (!act) act = st.list[0];
    return act ? String(act.name || '') : '';
  }

  /* ---------- الحالة ---------- */
  function sess() {
    var s = js(SESS, null) || {};
    return { run: s.run ? 1 : 0, start: Number(s.start) || 0, acc: Number(s.acc) || 0, sent: Number(s.sent) || 0 };
  }
  function saveSess(s) { w(SESS, s); }
  function elapsedMs() { var s = sess(); return s.acc + (s.run && s.start ? Math.max(0, Date.now() - s.start) : 0); }
  function mins() { var m = js(MINS, {}); return (m && typeof m === 'object') ? m : {}; }
  function todaySec() { return Number(mins()[todayISO()] || 0); }
  function tasks() { var a = js(TASKS, []); return Array.isArray(a) ? a : []; }
  function saveTasks(a) { w(TASKS, a); }
  function openTasks() { return tasks().filter(function (t) { return !t.done; }).length; }

  function fmt(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), q = s % 60;
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(h) + ':' + p2(m) + ':' + p2(q);
  }
  function minWord(m) {
    if (m === 1) return 'دقيقة';
    if (m === 2) return 'دقيقتين';
    if (m >= 3 && m <= 10) return 'دقايق';
    return 'دقيقة';
  }
  function human(sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60);
    if (m < 1) return 'أقل من دقيقة';
    if (m < 60) return arNum(m) + ' ' + minWord(m);
    var h = Math.floor(m / 60), r = m % 60;
    return arNum(h) + ' ساعة' + (r ? ' و' + arNum(r) + ' ' + minWord(r) : '');
  }

  /* ---------- بعث الدقايق ---------- */
  function queue() { var a = js(Q, []); return Array.isArray(a) ? a : []; }
  function saveQ(a) { w(Q, a); }

  function collect() {
    var s = sess();
    var total = s.acc + (s.run && s.start ? Math.max(0, Date.now() - s.start) : 0);
    var diff = Math.floor((total - s.sent) / 1000);
    if (diff < 1) return 0;
    if (diff > CAP) diff = CAP;
    s.sent = s.sent + diff;
    saveSess(s);
    var q = queue();
    q.push({ day: todayISO(), sec: diff });
    saveQ(q);
    return diff;
  }

  function sendQueue() {
    if (sending) return;
    var a = who(), q = queue();
    if (!a || !q.length) return;
    sending = true;
    var item = q[0];
    fetch(AUTH + '/min', {
      method: 'POST', mode: 'cors', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: a.code, sec: item.sec, day: item.day })
    }).then(function (r) { return r.json(); }).then(function (j) {
      sending = false;
      if (!j || !j.ok) return;
      var qq = queue(); qq.shift(); saveQ(qq);
      var m = mins();
      m[item.day] = Number(m[item.day] || 0) + Number(item.sec || 0);
      w(MINS, m);
      if (typeof j.live === 'number') liveN = j.live;
      if (qq.length) setTimeout(sendQueue, 300);
      if (document.getElementById(PANEL)) { paint(); setTimeout(function () { loadRank(false); }, 900); }
    }).catch(function () { sending = false; });
  }

  function ping() {
    var a = who();
    if (!a) return;
    fetch(AUTH + '/ping', {
      method: 'POST', mode: 'cors', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: a.code })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok && typeof j.live === 'number') { liveN = j.live; paintLive(); }
    }).catch(function () {});
  }

  function saveName(n) {
    setName(n);
    var a = who();
    if (!a) return;
    fetch(AUTH + '/studyname', {
      method: 'POST', mode: 'cors', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: a.code, name: n })
    }).then(function () {}).catch(function () {});
  }

  function liveText() { return liveN == null ? 'شغالين دلوقتي: —' : ('شغالين دلوقتي: ' + arNum(liveN)); }
  function paintLive() {
    var a = document.getElementById('sz-study-live');
    if (a) a.textContent = liveText();
    var b = document.getElementById('sz-study-live2');
    if (b) b.textContent = liveText();
  }

  /* ---------- الستايل ---------- */
  var CSS = ''
    + '#' + PANEL + '{position:fixed;inset:0;z-index:99995;display:none;flex-direction:column;background:#eef4f0;direction:rtl;font-family:inherit}'
    + '#' + PANEL + '.is-open{display:flex}'
    + '#' + PANEL + ' .st-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #d7e8df;flex:0 0 auto}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-top{background:#0f1d18;border-bottom-color:#1e3a30}'
    + '#' + PANEL + ' .st-top strong{font-size:14px;color:#0f5132;flex:1;text-align:center;font-weight:800}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-top strong{color:#a8e6c8}'
    + '#' + PANEL + ' .st-back{border:1px solid #cfe5da;background:#f3faf6;color:#0f5132;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:700}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-back{background:#152a22;border-color:#2c5245;color:#a8e6c8}'
    + '#' + PANEL + ' .st-body{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 44px}'
    + '#' + PANEL + ' .st-live{display:flex;align-items:center;justify-content:center;gap:8px;background:#0f5132;color:#fff;border-radius:14px;padding:11px 12px;font-size:13px;font-weight:800;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-live{background:#1b4a37}'
    + '#' + PANEL + ' .st-live .dot{width:8px;height:8px;border-radius:99px;background:#7bf0b4;box-shadow:0 0 0 0 rgba(123,240,180,.6);animation:szLive 2s ease-in-out infinite}'
    + '@keyframes szLive{0%,100%{opacity:1}50%{opacity:.35}}'
    + '#' + PANEL + ' .st-card{background:#fff;border:1px solid #d7e8df;border-radius:16px;padding:14px;margin:0 0 10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-card{background:#0f1d18;border-color:#1e3a30}'
    + '#' + PANEL + ' .st-h{font-size:12.5px;font-weight:800;color:#0f5132;margin:0 0 8px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-h{color:#a8e6c8}'
    + '#' + PANEL + ' .st-dua{font-size:12px;line-height:1.95;color:#3d6b57;text-align:center;margin:0 0 8px;font-weight:600}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-dua{color:#a9c4b7}'
    + '#' + PANEL + ' .st-clock{font-size:40px;font-weight:800;letter-spacing:1px;text-align:center;color:#0f5132;font-variant-numeric:tabular-nums;line-height:1.15;margin:2px 0 4px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-clock{color:#a8e6c8}'
    + '#' + PANEL + ' .st-note{text-align:center;font-size:11.5px;color:#4a6572;line-height:1.7}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-note{color:#9fb5ab}'
    + '#' + PANEL + ' .st-btns{display:flex;gap:8px;margin-top:12px}'
    + '#' + PANEL + ' .st-btns button{flex:1;border:0;border-radius:13px;padding:13px 6px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer}'
    + '#' + PANEL + ' .st-go{background:#0f5132;color:#fff}'
    + '#' + PANEL + ' .st-pause{background:#e8f1f9;color:#1d5b8a;border:1px solid #c9dced}'
    + '#' + PANEL + ' .st-end{background:#fff2f0;color:#8c2f2f;border:1px solid #e7c6c6}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-pause{background:#152a33;color:#9fd0f0;border-color:#255066}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-end{background:#2a1614;color:#ffb4ac;border-color:#5c2f2a}'
    + '#' + PANEL + ' .st-today{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:10px;font-size:12px;color:#4a6572}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-today{color:#9fb5ab}'
    + '#' + PANEL + ' .st-task{display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid #eef4f0}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-task{border-bottom-color:#1a2f27}'
    + '#' + PANEL + ' .st-task:last-of-type{border-bottom:0}'
    + '#' + PANEL + ' .st-ck{flex:0 0 auto;width:22px;height:22px;border-radius:7px;border:2px solid #cfe5da;background:#fff;color:transparent;font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-ck{background:#12241d;border-color:#2c5245}'
    + '#' + PANEL + ' .st-task.done .st-ck{background:#1d8a6b;border-color:#1d8a6b;color:#fff}'
    + '#' + PANEL + ' .st-tt{flex:1;min-width:0;font-size:13px;color:#20342c;line-height:1.45;word-break:break-word}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-tt{color:#dceee5}'
    + '#' + PANEL + ' .st-task.done .st-tt{color:#7d9a8f;text-decoration:line-through}'
    + '#' + PANEL + ' .st-del{flex:0 0 auto;border:1px solid #e7c6c6;background:#fff8f8;color:#8c2f2f;border-radius:9px;padding:5px 8px;font:inherit;font-size:11px;font-weight:700}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-del{background:#2a1614;border-color:#5c2f2a;color:#ffb4ac}'
    + '#' + PANEL + ' .st-add{display:flex;gap:8px;margin-top:10px}'
    + '#' + PANEL + ' .st-in{flex:1;min-width:0;box-sizing:border-box;border:1px solid #cfe5da;border-radius:11px;padding:10px;font:inherit;font-size:13px;background:#fff;color:#20342c;direction:rtl}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-in{background:#12241d;border-color:#2c5245;color:#dceee5}'
    + '#' + PANEL + ' .st-addbtn{border:0;border-radius:11px;padding:0 14px;background:#0f5132;color:#fff;font:inherit;font-size:13px;font-weight:800}'
    + '#' + PANEL + ' .st-empty{text-align:center;font-size:12px;color:#4a6572;padding:10px 0}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-empty{color:#9fb5ab}'
    + '#' + PANEL + ' .st-views{display:flex;gap:6px;margin:0 0 10px}'
    + '#' + PANEL + ' .st-views button{flex:1;border:1px solid #cfe5da;background:#f3faf6;color:#0f5132;border-radius:11px;padding:9px 4px;font:inherit;font-size:12px;font-weight:800}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-views button{background:#152a22;border-color:#2c5245;color:#a8e6c8}'
    + '#' + PANEL + ' .st-views button.on{background:#0f5132;color:#fff;border-color:#0f5132}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-views button.on{background:#2fa36b;color:#04140d;border-color:#2fa36b}'
    + '#' + PANEL + ' .st-item{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #d7e8df;border-radius:13px;padding:11px 12px;margin:0 0 8px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-item{background:#0f1d18;border-color:#1e3a30}'
    + '#' + PANEL + ' .st-item.me{border-color:#2fa36b;box-shadow:inset 0 0 0 1px #2fa36b}'
    + '#' + PANEL + ' .st-n{flex:0 0 26px;text-align:center;font-size:13px;font-weight:800;color:#0f5132}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-n{color:#a8e6c8}'
    + '#' + PANEL + ' .st-name{flex:1;min-width:0;font-size:13px;font-weight:700;color:#20342c;line-height:1.4;word-break:break-word}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-name{color:#dceee5}'
    + '#' + PANEL + ' .st-val{flex:0 0 auto;font-size:12px;font-weight:800;color:#0f5132;background:#e9f7ef;border-radius:999px;padding:4px 9px;white-space:nowrap}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-val{color:#a8e6c8;background:#1b3229}'
    + '#' + PANEL + ' .st-foot{font-size:11px;color:#4a6572;line-height:1.7;text-align:center;margin-top:10px}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .st-foot{color:#9fb5ab}'
    + '#' + PANEL + ' .st-namebox{display:flex;gap:8px;margin-top:8px}'
    + '#' + TAB + ' .sz-sec-row-ic{font-size:15px}';

  function injectCSS() {
    if (document.getElementById('sz-study-css')) return;
    var st = document.createElement('style');
    st.id = 'sz-study-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- اللوحة ---------- */
  function panel() {
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = el('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    var top = el('div', 'st-top');
    var back = el('button', 'st-back', 'رجوع');
    back.type = 'button';
    back.addEventListener('click', function () { p.classList.remove('is-open'); });
    top.appendChild(back);
    top.appendChild(el('strong', null, 'مجموعة مذاكرة'));
    p.appendChild(top);
    var body = el('div', 'st-body');
    body.id = 'sz-study-body';
    p.appendChild(body);
    document.body.appendChild(p);
    return p;
  }

  function paint() {
    var p = document.getElementById(PANEL);
    if (!p || !p.classList.contains('is-open')) return;
    var body = document.getElementById('sz-study-body');
    if (!body) return;
    var sc = body.scrollTop || 0;
    body.innerHTML = '';
    var a = who(), nm = myName(), s = sess();

    var lv = el('div', 'st-live');
    lv.appendChild(el('span', 'dot'));
    var lvt = el('span', null, liveText());
    lvt.id = 'sz-study-live';
    lv.appendChild(lvt);
    body.appendChild(lv);

    /* الاسم: أول مرة بس، والطالب بيكتبه بنفسه */
    if (!nm) {
      var nc = el('div', 'st-card');
      nc.appendChild(el('div', 'st-h', 'اسمك إيه؟'));
      nc.appendChild(el('div', 'st-note', 'هيتسجل مرة واحدة بس، وهو اللي هيظهر لباقي الطلبة في الترتيب.'));
      var box = el('div', 'st-namebox');
      var nin = el('input', 'st-in');
      nin.type = 'text'; nin.id = 'sz-study-namein'; nin.setAttribute('placeholder', 'اكتب اسمك'); nin.setAttribute('dir', 'rtl');
      var nok = el('button', 'st-addbtn', 'حفظ');
      nok.type = 'button';
      var save = function () {
        var v = String(nin.value || '').trim();
        if (v.length < 2) { nin.focus(); return; }
        saveName(v);
        paint(); loadRank(true);
      };
      nok.addEventListener('click', save);
      nin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
      box.appendChild(nin); box.appendChild(nok);
      nc.appendChild(box);
      if (!a) nc.appendChild(el('div', 'st-foot', 'من غير كود مش هيقدر يتحسب لك ترتيب — بس الاسم هيتسجل على جهازك.'));
      body.appendChild(nc);
    }

    /* الجلسة */
    var card = el('div', 'st-card');
    card.appendChild(el('div', 'st-h', s.run ? 'جلسة شغالة' : 'جلسة مذاكرة'));
    /* دعاء قبل المذاكرة وهو شغال، ودعاء بعدها لما يوقف — بالنص زي ما هو */
    card.appendChild(el('div', 'st-dua', s.run ? DUA_BEFORE : DUA_AFTER));
    card.appendChild(el('div', 'st-clock', fmt(elapsedMs())));
    card.appendChild(el('div', 'st-note', s.run ? 'المؤقت شغال — سيب الموبايل وذاكر.' : (s.acc ? 'متوقف مؤقتًا. الدقايق اللي فاتت محسوبة.' : 'اضغط ابدأ لما تبدأ تذاكر بجد.')));
    var btns = el('div', 'st-btns');
    if (!s.run) {
      var go = el('button', 'st-go', s.acc ? 'كمّل' : 'ابدأ');
      go.type = 'button';
      go.addEventListener('click', start);
      btns.appendChild(go);
    } else {
      var pz = el('button', 'st-pause', 'وقفة');
      pz.type = 'button'; pz.addEventListener('click', pause);
      btns.appendChild(pz);
      var en = el('button', 'st-end', 'إنهاء');
      en.type = 'button'; en.addEventListener('click', finish);
      btns.appendChild(en);
    }
    card.appendChild(btns);
    var td = el('div', 'st-today');
    td.appendChild(el('span', null, 'النهاردة: ' + human(todaySec())));
    if (!a) td.appendChild(el('span', null, ' · من غير كود مفيش ترتيب'));
    card.appendChild(td);
    body.appendChild(card);

    /* التاسكات */
    var tc = el('div', 'st-card');
    tc.appendChild(el('div', 'st-h', 'تاسكاتي' + (openTasks() ? ' · ' + arNum(openTasks()) + ' مفتوح' : '')));
    var list = tasks();
    if (!list.length) tc.appendChild(el('div', 'st-empty', 'مفيش تاسكات. اكتب حاجة تحت.'))
    list.forEach(function (t) {
      var r = el('div', 'st-task' + (t.done ? ' done' : ''));
      var ck = el('button', 'st-ck', t.done ? '✓' : '');
      ck.type = 'button';
      ck.addEventListener('click', function () {
        var arr = tasks();
        for (var i = 0; i < arr.length; i++) if (arr[i].id === t.id) arr[i].done = !arr[i].done;
        saveTasks(arr); paint();
      });
      var del = el('button', 'st-del', 'حذف');
      del.type = 'button';
      del.addEventListener('click', function () {
        saveTasks(tasks().filter(function (x) { return x.id !== t.id; }));
        paint();
      });
      r.appendChild(ck); r.appendChild(el('span', 'st-tt', t.t)); r.appendChild(del);
      tc.appendChild(r);
    });
    var add = el('div', 'st-add');
    var inp = el('input', 'st-in');
    inp.type = 'text'; inp.id = 'sz-study-taskin'; inp.setAttribute('placeholder', 'تاسك جديد…'); inp.setAttribute('dir', 'rtl');
    var ab = el('button', 'st-addbtn', 'إضافة');
    ab.type = 'button';
    var addTask = function () {
      var v = String(inp.value || '').trim();
      if (!v) return;
      var arr = tasks();
      arr.push({ id: uid(), t: v.slice(0, 160), done: false });
      saveTasks(arr); paint();
    };
    ab.addEventListener('click', addTask);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addTask(); } });
    add.appendChild(inp); add.appendChild(ab);
    tc.appendChild(add);
    body.appendChild(tc);

    /* الترتيب */
    var rc = el('div', 'st-card');
    rc.appendChild(el('div', 'st-h', 'الترتيب'));
    var views = el('div', 'st-views');
    [['total', 'الكلي'], ['today', 'النهاردة'], ['week', 'الأسبوعي']].forEach(function (v) {
      var b = el('button', rankView === v[0] ? 'on' : '', v[1]);
      b.type = 'button';
      b.addEventListener('click', function () { rankView = v[0]; paint(); });
      views.appendChild(b);
    });
    rc.appendChild(views);
    if (!a) {
      rc.appendChild(el('div', 'st-empty', 'الترتيب للطلبة اللي داخلين بكودهم. ادخل بكودك من الرئيسية وارجع هنا.'));
    } else if (!nm) {
      rc.appendChild(el('div', 'st-empty', 'اكتب اسمك فوق الأول عشان تظهر في الترتيب.'));
    } else if (rankBusy && !rankData) {
      rc.appendChild(el('div', 'st-empty', 'بنجيب الترتيب…'));
    } else if (!rankData) {
      rc.appendChild(el('div', 'st-empty', 'مش قادر أحمّل الترتيب دلوقتي.'));
      var rb = el('button', 'st-addbtn', 'حاول تاني');
      rb.type = 'button'; rb.style.marginTop = '8px'; rb.style.width = '100%';
      rb.addEventListener('click', function () { loadRank(true); });
      rc.appendChild(rb);
    } else {
      var today = todayISO(), camp = myCamp();
      var rows = (rankData.list || []).filter(function (x) {
        if (!camp) return true;
        var cs = x.c || [];
        return !cs.length || cs.indexOf(camp) >= 0;
      }).map(function (x) {
        var val = rankView === 'total' ? Number(x.t || 0) : (rankView === 'today' ? Number((x.d || {})[today] || 0) : weekSum(x.d || {}));
        return { n: x.n, v: val, me: String(x.n) === nm };
      });
      var mine = false, i;
      for (i = 0; i < rows.length; i++) if (rows[i].me) mine = true;
      if (!mine) rows.push({ n: nm, v: 0, me: true });
      rows.sort(function (p, q) { return q.v - p.v; });
      var shown = 0;
      rows.forEach(function (x) {
        if (x.v <= 0 && !x.me) return;
        shown++;
        var r = el('div', 'st-item' + (x.me ? ' me' : ''));
        r.appendChild(el('div', 'st-n', String(shown)));
        r.appendChild(el('div', 'st-name', x.n || 'طالب'));
        r.appendChild(el('div', 'st-val', x.v > 0 ? human(x.v) : 'لسه مفيش'));
        rc.appendChild(r);
      });
      if (!shown) rc.appendChild(el('div', 'st-empty', 'لسه محدش سجّل دقايق في المعسكر ده. أول جلسة تظهر هنا.'));
      rc.appendChild(el('div', 'st-foot', 'النقط = دقايق المذاكرة اللي اتسجلت بالمؤقت (دقيقة = نقطة)' + (camp ? ' في ' + camp : '') + '.'));
    }
    body.appendChild(rc);
    body.scrollTop = sc;
  }

  function weekSum(days) {
    var out = 0, now = Date.now();
    for (var i = 0; i < 7; i++) out += Number(days[dayISO(now - i * 86400000)] || 0);
    return out;
  }

  function start() {
    var s = sess(); s.run = 1; s.start = Date.now(); saveSess(s);
    paint(); startTicks(); ping();
    setTimeout(function () { collect(); sendQueue(); }, 5000);
  }
  function pause() {
    var s = sess();
    if (s.run) { s.acc = s.acc + Math.max(0, Date.now() - s.start); s.run = 0; s.start = 0; }
    saveSess(s);
    collect(); sendQueue(); paint();
  }
  function finish() {
    pause();
    var s = sess(); s.acc = 0; s.sent = 0; s.run = 0; s.start = 0;
    saveSess(s); paint();
  }

  function startTicks() {
    if (tickT) return;
    tickT = setInterval(function () {
      var s = sess();
      var clk = document.querySelector('#' + PANEL + ' .st-clock');
      if (clk) clk.textContent = fmt(elapsedMs());
      if (s.run) {
        collect(); sendQueue();
        if (Date.now() - (pingT || 0) > 60000) { pingT = Date.now(); ping(); }
      }
    }, 1000);
  }

  function loadRank(force) {
    var a = who();
    if (!a) { rankData = null; paint(); return; }
    if (rankBusy) return;
    rankBusy = true;
    if (!rankData) paint();
    fetch(AUTH + '/rank', {
      method: 'POST', mode: 'cors', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: a.code })
    }).then(function (r) { return r.json(); }).then(function (j) {
      rankBusy = false;
      if (j && j.ok) { rankData = j; if (typeof j.live === 'number') liveN = j.live; }
      paint();
    }).catch(function () { rankBusy = false; paint(); });
  }

  function open() {
    injectCSS();
    var p = panel();
    p.classList.add('is-open');
    paint();
    if (who()) { ping(); loadRank(true); }
    startTicks();
    collect(); sendQueue();
  }

  /* ---------- زرار التاب ---------- */
  function makeTab() {
    var host = document.getElementById('sz-secs');
    if (!host || document.getElementById(TAB)) return;
    var b = el('button', 'sz-sec');
    b.type = 'button';
    b.id = TAB;
    b.appendChild(el('span', 'sz-sec-row-ic', '👥'));
    b.appendChild(el('strong', null, 'مجموعة مذاكرة'));
    b.addEventListener('click', open);
    host.appendChild(b);
  }

  function boot() {
    injectCSS();
    makeTab();
    var tries = 0;
    var t = setInterval(function () { tries++; makeTab(); if (tries > 40) clearInterval(t); }, 500);
    collect(); sendQueue();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { collect(); sendQueue(); if (sess().run) ping(); } });
    window.addEventListener('online', function () { sendQueue(); });
    window.addEventListener('pagehide', function () { collect(); });
  }

  window.__szStudy = { open: open, state: sess, elapsed: elapsedMs, todaySec: todaySec, tasks: tasks, send: sendQueue, rank: function () { return rankData; }, name: myName };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
