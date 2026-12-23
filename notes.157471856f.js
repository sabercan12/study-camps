/* Study Camps — تظليل وملاحظات على صفحات المحاضرات
   التظليل بيتحفظ على الجهاز، وبيتربط بالمحاضرة ورقم الصفحة ومكانه على الصفحة
   بنسبة من الصورة، عشان يفضل في نفس مكانه على أي مقاس شاشة. */
(function () {
  'use strict';
  if (window.__szNotes) return;
  var LS = 'sz.notes.v1';
  var COLORS = [
    { k: 'y', fill: 'rgba(255,214,64,.45)', solid: '#e0a800' },
    { k: 'g', fill: 'rgba(64,196,120,.38)', solid: '#1f8a55' },
    { k: 'p', fill: 'rgba(255,120,160,.36)', solid: '#c2447a' }
  ];
  var dirKey = '';
  var mode = false;
  var pages = [];
  var draft = null, drawing = false, startPt = null, draftEl = null;

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function load() {
    try { var j = JSON.parse(localStorage.getItem(LS) || '{}'); return (j && typeof j === 'object') ? j : {}; } catch (e) { return {}; }
  }
  function persist(all) {
    try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {}
  }
  function notesFor(key) {
    var all = load();
    return (all[key] && all[key].notes) ? all[key].notes : [];
  }
  function writeNotes(key, list) {
    var all = load();
    if (!all[key]) all[key] = { title: '', notes: [] };
    all[key].notes = list;
    var t = document.getElementById('sz-sum-title');
    if (t) all[key].title = t.textContent || '';
    persist(all);
  }
  function colorOf(k) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].k === k) return COLORS[i];
    return COLORS[0];
  }
  function arNum(n) {
    var d = '٠١٢٣٤٥٦٧٨٩', s = String(n), o = '';
    for (var i = 0; i < s.length; i++) o += (d[s.charCodeAt(i) - 48] || s.charAt(i));
    return o;
  }

  /* ---------- الشكل ---------- */
  function injectCSS() {
    if (document.getElementById('sz-nt-css')) return;
    var css = ''
      + '#sz-sum-view .sz-sum-view-top strong{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-width:0}'
      + '#sz-sum-view .sz-sum-close{white-space:nowrap;flex:0 0 auto}'
      + '#sz-sum-view .sz-sum-actions{flex:0 0 auto}'
      + '#sz-nt-list svg{display:block}'
      + '#sz-nt-mode,#sz-nt-list{border:0;background:rgba(255,255,255,.18);color:#fff;font:inherit;font-weight:700;'
      + 'border-radius:10px;padding:8px 10px;min-height:38px;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}'
      + '#sz-nt-mode.is-on{background:#fff;color:#0f5132}'
      + '.sz-nt-page{position:relative;margin:0 0 10px;border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 2px 10px rgba(15,81,50,.12)}'
      + '.sz-nt-page>.sz-sum-page{margin:0;border-radius:0;box-shadow:none}'
      + '.sz-nt-layer{position:absolute;inset:0;pointer-events:none;touch-action:pan-y}'
      + '.sz-nt-layer.is-draw{pointer-events:auto;touch-action:none;cursor:crosshair}'
      + '.sz-nt-hl{position:absolute;border-radius:4px;pointer-events:auto;cursor:pointer;'
      + 'box-shadow:inset 0 0 0 1px rgba(15,81,50,.18)}'
      + '.sz-nt-hl.is-draft{pointer-events:none}'
      + '.sz-nt-hl .sz-nt-dot{position:absolute;top:-5px;left:-5px;width:9px;height:9px;border-radius:50%;'
      + 'background:#0f5132;box-shadow:0 0 0 2px #fff}'
      + '.sz-nt-hl.is-flash{animation:szNtFlash .9s ease 2}'
      + '@keyframes szNtFlash{0%,100%{box-shadow:inset 0 0 0 1px rgba(15,81,50,.18)}50%{box-shadow:inset 0 0 0 3px #0f5132}}'
      + '.sz-nt-hint{position:absolute;top:8px;right:8px;left:8px;z-index:5;background:#0f5132;color:#fff;'
      + 'font-size:12.5px;font-weight:700;text-align:center;padding:8px 10px;border-radius:10px;box-shadow:0 6px 18px rgba(15,81,50,.28)}'
      + '.sz-nt-sheet{position:fixed;left:0;right:0;bottom:0;z-index:97;background:#fff;border-radius:18px 18px 0 0;'
      + 'box-shadow:0 -10px 40px rgba(8,32,22,.28);padding:14px 14px calc(14px + env(safe-area-inset-bottom));'
      + 'max-height:76vh;overflow:auto;direction:rtl}'
      + '.sz-nt-sheet h4{margin:0 0 10px;font-size:14px;color:#0f5132}'
      + '.sz-nt-cols{display:flex;gap:8px;margin:0 0 10px}'
      + '.sz-nt-col{flex:1;border:2px solid #e2ece6;background:#f7fbf9;border-radius:12px;padding:10px 6px;font:inherit;'
      + 'font-size:12px;font-weight:700;color:#0f5132;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}'
      + '.sz-nt-col.is-sel{border-color:#0f5132}'
      + '.sz-nt-col i{width:14px;height:14px;border-radius:4px;display:inline-block}'
      + '.sz-nt-sheet textarea{width:100%;box-sizing:border-box;min-height:74px;border:1px solid #cfe0d7;border-radius:12px;'
      + 'padding:10px;font:inherit;font-size:14px;color:#123;resize:vertical;background:#fff}'
      + '.sz-nt-btns{display:flex;gap:8px;margin:10px 0 0}'
      + '.sz-nt-btns button{flex:1;border:0;border-radius:12px;padding:12px 8px;font:inherit;font-weight:700;font-size:14px;cursor:pointer}'
      + '.sz-nt-save{background:#0f5132;color:#fff}'
      + '.sz-nt-del{background:#fdeaea;color:#a51f1f;flex:0 0 auto;padding:12px 14px!important}'
      + '.sz-nt-cancel{background:#eef3f0;color:#2c4a3d}'
      + '.sz-nt-row{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:right;border:0;background:#f7fbf9;'
      + 'border-radius:12px;padding:10px;margin:0 0 8px;font:inherit;cursor:pointer}'
      + '.sz-nt-row .sz-nt-pg{flex:0 0 auto;font-size:11.5px;font-weight:700;color:#0f5132;background:#e3f2ea;border-radius:8px;padding:3px 7px}'
      + '.sz-nt-row .sz-nt-tx{flex:1;min-width:0;font-size:13.5px;line-height:1.6;color:#173a2c;white-space:pre-wrap;word-break:break-word}'
      + '.sz-nt-row .sz-nt-tx em{color:#6b8a7b;font-style:normal}'
      + '.sz-nt-empty{font-size:13px;color:#5c7a6c;text-align:center;padding:18px 8px;line-height:1.7}'
      + 'html[data-sz-theme="dark"] .sz-nt-sheet{background:#101a16;color:#dff3e8}'
      + 'html[data-sz-theme="dark"] .sz-nt-sheet h4{color:#8fe0b6}'
      + 'html[data-sz-theme="dark"] .sz-nt-col{background:#16261f;border-color:#1d3a30;color:#dff3e8}'
      + 'html[data-sz-theme="dark"] .sz-nt-col.is-sel{border-color:#8fe0b6}'
      + 'html[data-sz-theme="dark"] .sz-nt-sheet textarea{background:#16261f;border-color:#1d3a30;color:#eaf6ef}'
      + 'html[data-sz-theme="dark"] .sz-nt-cancel{background:#1b2b24;color:#cfe8db}'
      + 'html[data-sz-theme="dark"] .sz-nt-row{background:#16261f}'
      + 'html[data-sz-theme="dark"] .sz-nt-row .sz-nt-pg{background:#1d3a30;color:#9fe3c0}'
      + 'html[data-sz-theme="dark"] .sz-nt-row .sz-nt-tx{color:#e2f3ea}'
      + 'html[data-sz-theme="dark"] .sz-nt-empty{color:#9fb5ab}'
      + 'html[data-sz-theme="dark"] .sz-nt-hl .sz-nt-dot{box-shadow:0 0 0 2px #16261f}';
    var st = document.createElement('style');
    st.id = 'sz-nt-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* ---------- الورقة اللي تحت (تحرير الملاحظة) ---------- */
  var sheetAt = 0;
  function closeSheet() {
    var s = document.getElementById('sz-nt-sheet');
    if (s && s.parentNode) s.parentNode.removeChild(s);
  }
  function sheet(title) {
    closeSheet();
    var s = el('div', 'sz-nt-sheet');
    s.id = 'sz-nt-sheet';
    s.appendChild(el('h4', null, title));
    document.body.appendChild(s);
    sheetAt = Date.now();
    return s;
  }

  function openEditor(target) {
    /* target: {page, rect, hl} — hl موجود يعني بنعدّل تظليل قديم */
    var s = sheet(target.hl ? 'الملاحظة' : 'تظليل جديد');
    var chosen = target.hl ? target.hl.c : 'y';
    var cols = el('div', 'sz-nt-cols');
    COLORS.forEach(function (c) {
      var b = el('button', 'sz-nt-col' + (c.k === chosen ? ' is-sel' : ''));
      b.type = 'button';
      var sw = el('i');
      sw.style.background = c.solid;
      b.appendChild(sw);
      b.appendChild(document.createTextNode(c.k === 'y' ? 'أصفر' : (c.k === 'g' ? 'أخضر' : 'وردي')));
      b.addEventListener('click', function () {
        chosen = c.k;
        Array.prototype.forEach.call(cols.children, function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel');
        if (draftEl) draftEl.style.background = colorOf(c.k).fill;
      });
      cols.appendChild(b);
    });
    s.appendChild(cols);
    var ta = el('textarea');
    ta.id = 'sz-nt-text';
    ta.setAttribute('placeholder', 'اكتب ملاحظتك هنا (اختياري)');
    ta.value = target.hl ? (target.hl.t || '') : '';
    s.appendChild(ta);
    var btns = el('div', 'sz-nt-btns');
    var save = el('button', 'sz-nt-save', 'حفظ');
    save.type = 'button';
    var cancel = el('button', 'sz-nt-cancel', 'إلغاء');
    cancel.type = 'button';
    cancel.addEventListener('click', function () {
      if (draftEl && draftEl.parentNode) draftEl.parentNode.removeChild(draftEl);
      draftEl = null; draft = null; closeSheet();
    });
    save.addEventListener('click', function () {
      var list = notesFor(dirKey);
      var txt = (ta.value || '').trim();
      if (target.hl) {
        target.hl.c = chosen;
        target.hl.t = txt;
        target.hl.ts = Date.now();
      } else {
        list.push({ id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          page: target.page, x: target.rect.x, y: target.rect.y, w: target.rect.w, h: target.rect.h,
          c: chosen, t: txt, ts: Date.now() });
      }
      writeNotes(dirKey, list);
      draftEl = null; draft = null;
      closeSheet();
      paint();
      updateListBtn();
    });
    btns.appendChild(save);
    if (target.hl) {
      var del = el('button', 'sz-nt-del', 'حذف');
      del.type = 'button';
      del.addEventListener('click', function () {
        var list = notesFor(dirKey).filter(function (n) { return n.id !== target.hl.id; });
        writeNotes(dirKey, list);
        closeSheet();
        paint();
        updateListBtn();
      });
      btns.appendChild(del);
    }
    btns.appendChild(cancel);
    s.appendChild(btns);
    setTimeout(function () { try { ta.focus(); } catch (e) {} }, 60);
  }

  /* ---------- قايمة الملاحظات للمحاضرة ---------- */
  function openList() {
    var list = notesFor(dirKey);
    list = list.slice().sort(function (a, b) { return (a.page - b.page) || (a.y - b.y); });
    var t = document.getElementById('sz-sum-title');
    var s = sheet('ملاحظاتي · ' + (t ? t.textContent : ''));
    if (!list.length) {
      s.appendChild(el('div', 'sz-nt-empty', 'لسه مفيش ملاحظات في المحاضرة دي.\nدوس «تظليل» فوق، واسحب على أي جزء من الصفحة.'));
      var c0 = el('div', 'sz-nt-btns');
      var b0 = el('button', 'sz-nt-cancel', 'تمام');
      b0.type = 'button';
      b0.addEventListener('click', closeSheet);
      c0.appendChild(b0);
      s.appendChild(c0);
      return;
    }
    list.forEach(function (n) {
      var row = el('button', 'sz-nt-row');
      row.type = 'button';
      var pg = el('span', 'sz-nt-pg', 'صفحة ' + arNum(n.page));
      row.appendChild(pg);
      var tx = el('span', 'sz-nt-tx');
      if (n.t) tx.textContent = n.t;
      else tx.appendChild(el('em', null, 'تظليل من غير ملاحظة'));
      row.appendChild(tx);
      var dot = el('span');
      dot.style.cssText = 'flex:0 0 auto;width:12px;height:12px;border-radius:4px;margin-top:3px;background:' + colorOf(n.c).solid;
      row.appendChild(dot);
      row.addEventListener('click', function () { closeSheet(); jumpTo(n); });
      s.appendChild(row);
    });
  }

  function jumpTo(n) {
    var box = document.getElementById('sz-sum-pages');
    if (!box) return;
    var p = pages[n.page - 1];
    if (!p) return;
    box.scrollTop = p.wrap.offsetTop - box.offsetTop - 8;
    var layer = p.layer;
    var target = null;
    Array.prototype.forEach.call(layer.querySelectorAll('.sz-nt-hl'), function (h) {
      if (h.getAttribute('data-id') === n.id) target = h;
    });
    if (target) {
      target.classList.remove('is-flash');
      void target.offsetWidth;
      target.classList.add('is-flash');
    }
  }

  /* ---------- الرسم على الصفحة ---------- */
  function paint() {
    var list = notesFor(dirKey);
    var box0 = document.getElementById('sz-sum-pages');
    if (box0) Array.prototype.forEach.call(box0.querySelectorAll('.sz-nt-hl'), function (h) { h.parentNode.removeChild(h); });
    pages.forEach(function (p) {
      Array.prototype.forEach.call(p.layer.querySelectorAll('.sz-nt-hl'), function (h) { h.parentNode.removeChild(h); });
      list.forEach(function (n) {
        if (n.page !== p.page) return;
        var h = el('div', 'sz-nt-hl');
        h.setAttribute('data-id', n.id);
        h.style.cssText = 'left:' + (n.x * 100) + '%;top:' + (n.y * 100) + '%;width:' + (n.w * 100) + '%;height:' + (n.h * 100) + '%;background:' + colorOf(n.c).fill;
        if (n.t) h.appendChild(el('span', 'sz-nt-dot'));
        h.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (mode) return;
          openEditor({ page: n.page, rect: n, hl: n });
        });
        p.layer.appendChild(h);
      });
    });
  }

  function onDown(ev) {
    if (!mode || !ev.isPrimary) return;
    var layer = ev.currentTarget;
    var r = layer.getBoundingClientRect();
    if (!r.width || !r.height) return;
    startPt = { x: clamp01((ev.clientX - r.left) / r.width), y: clamp01((ev.clientY - r.top) / r.height) };
    drawing = true;
    draftEl = el('div', 'sz-nt-hl is-draft');
    draftEl.style.background = colorOf('y').fill;
    layer.appendChild(draftEl);
    try { layer.setPointerCapture(ev.pointerId); } catch (e) {}
    ev.preventDefault();
  }
  function onMove(ev) {
    if (!drawing || !draftEl) return;
    var layer = ev.currentTarget;
    var r = layer.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = clamp01((ev.clientX - r.left) / r.width), y = clamp01((ev.clientY - r.top) / r.height);
    var rect = { x: Math.min(x, startPt.x), y: Math.min(y, startPt.y), w: Math.abs(x - startPt.x), h: Math.abs(y - startPt.y) };
    draftEl.style.cssText = 'left:' + (rect.x * 100) + '%;top:' + (rect.y * 100) + '%;width:' + (rect.w * 100) + '%;height:' + (rect.h * 100) + '%;background:' + colorOf('y').fill;
    draft = rect;
    ev.preventDefault();
  }
  function onUp(ev) {
    if (!drawing) return;
    drawing = false;
    var page = parseInt(ev.currentTarget.getAttribute('data-page'), 10) || 1;
    var rect = draft;
    draft = null;
    if (!rect || rect.w < 0.02 || rect.h < 0.012) {
      if (draftEl && draftEl.parentNode) draftEl.parentNode.removeChild(draftEl);
      draftEl = null;
      return;
    }
    openEditor({ page: page, rect: rect, hl: null });
  }

  /* ---------- تركيب على صفحات المحاضرة ---------- */
  function slotKey() {
    var img = document.querySelector('#sz-sum-pages img.sz-sum-page');
    if (!img) return '';
    var s = img.getAttribute('src') || '';
    var m = /assets\/summaries\/([^\/]+)\//.exec(s);
    if (m) return m[1];
    try { return new URL(s, location.href).pathname.replace(/\/p\d+\.webp$/i, ''); } catch (e) { return s; }
  }

  function setup() {
    var box = document.getElementById('sz-sum-pages');
    var view = document.getElementById('sz-sum-view');
    if (!box || !view || !view.classList.contains('is-open') || box.classList.contains('is-frame')) {
      hideChrome();
      return;
    }
    var imgs = box.querySelectorAll('img.sz-sum-page');
    if (!imgs.length) return;
    var mb = document.getElementById('sz-nt-mode'), lb = document.getElementById('sz-nt-list');
    if (mb) mb.style.display = '';
    if (lb) lb.style.display = '';
    var key = slotKey();
    if (!key) return;
    var changed = key !== dirKey;
    dirKey = key;
    pages = [];
    var seenPages = {};
    Array.prototype.forEach.call(imgs, function (img, i) {
      if (seenPages[i + 1]) return;
      seenPages[i + 1] = 1;
      var wrap = img.parentNode;
      if (!wrap || !wrap.classList || !wrap.classList.contains('sz-nt-page')) {
        wrap = el('div', 'sz-nt-page');
        img.parentNode.insertBefore(wrap, img);
        wrap.appendChild(img);
        var layer = el('div', 'sz-nt-layer');
        layer.setAttribute('data-page', String(i + 1));
        layer.addEventListener('pointerdown', onDown);
        layer.addEventListener('pointermove', onMove);
        layer.addEventListener('pointerup', onUp);
        layer.addEventListener('pointercancel', function () {
          drawing = false; draft = null;
          if (draftEl && draftEl.parentNode) draftEl.parentNode.removeChild(draftEl);
          draftEl = null;
        });
        wrap.appendChild(layer);
      }
      var lyr = wrap.querySelector('.sz-nt-layer');
      if (mode) lyr.classList.add('is-draw'); else lyr.classList.remove('is-draw');
      pages.push({ img: img, wrap: wrap, layer: lyr, page: i + 1 });
    });
    paint();
    updateListBtn();
    if (changed && mode) showHint();
  }

  function showHint() {
    var box = document.getElementById('sz-sum-pages');
    if (!box) return;
    var old = document.getElementById('sz-nt-hint');
    if (old) old.parentNode.removeChild(old);
    var h = el('div', 'sz-nt-hint', 'اسحب بإصبعك على أي جزء من الصفحة عشان تظلله');
    h.id = 'sz-nt-hint';
    h.style.position = 'fixed';
    h.style.top = '56px';
    h.style.left = '12px';
    h.style.right = '12px';
    document.body.appendChild(h);
    setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 2600);
  }

  var NOTE_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h11M4 10h11M4 14.5h7"/><path d="M15.5 19.2 20 14.7a1.6 1.6 0 0 0-2.3-2.3L13.2 16.9l-.6 2.9z"/></svg>';
  function updateListBtn() {
    var b = document.getElementById('sz-nt-list');
    if (!b) return;
    var n = notesFor(dirKey).length;
    b.innerHTML = NOTE_ICON + (n ? '<span>' + arNum(n) + '</span>' : '');
    b.setAttribute('aria-label', n ? ('ملاحظاتي: ' + arNum(n)) : 'ملاحظاتي');
    b.title = 'ملاحظاتي';
  }

  function hideChrome() {
    var m = document.getElementById('sz-nt-mode');
    var l = document.getElementById('sz-nt-list');
    if (m) m.style.display = 'none';
    if (l) l.style.display = 'none';
    closeSheet();
  }

  function buildChrome() {
    var actions = document.querySelector('#sz-sum-view .sz-sum-actions');
    if (!actions) return;
    if (!document.getElementById('sz-nt-mode')) {
      var m = el('button', '', 'تظليل');
      m.type = 'button';
      m.id = 'sz-nt-mode';
      m.addEventListener('click', function () {
        mode = !mode;
        m.classList.toggle('is-on', mode);
        pages.forEach(function (p) {
          if (mode) p.layer.classList.add('is-draw'); else p.layer.classList.remove('is-draw');
        });
        if (mode) showHint();
      });
      actions.insertBefore(m, actions.firstChild);
    }
    if (!document.getElementById('sz-nt-list')) {
      var l = el('button', '');
      l.type = 'button';
      l.id = 'sz-nt-list';
      l.innerHTML = NOTE_ICON;
      l.addEventListener('click', openList);
      var mm = document.getElementById('sz-nt-mode');
      actions.insertBefore(l, mm ? mm.nextSibling : actions.firstChild);
    }
  }

  injectCSS();
  buildChrome();
  var wired = false;
  function wire() {
    if (wired) return true;
    var v = document.getElementById('sz-sum-view');
    if (!v) return false;
    buildChrome();
    /* المراقبة على أبناء الصفحات بس، عشان مايحصلش لف: التظليل بيتحط جوه الطبقة */
    new MutationObserver(function () { buildChrome(); setup(); }).observe(v, { childList: true, attributes: true, attributeFilter: ['class'] });
    var box = document.getElementById('sz-sum-pages');
    if (box) new MutationObserver(function () { buildChrome(); setup(); }).observe(box, { childList: true });
    wired = true;
    return true;
  }
  if (!wire()) {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (wire() || tries > 120) { clearInterval(t); setup(); }
    }, 400);
  }
  document.addEventListener('click', function (ev) {
    var v = document.getElementById('sz-sum-view');
    if (v && !v.classList.contains('is-open')) { closeSheet(); return; }
    var s = document.getElementById('sz-nt-sheet');
    if (!s) return;
    if (s.contains(ev.target)) return;
    /* الضغط بره الورقة بيقفلها، بس مش في أول لحظة بتتفتح فيها (نفس الضغطة) */
    if (Date.now() - sheetAt < 400) return;
    if (ev.target.closest && (ev.target.closest('#sz-nt-mode') || ev.target.closest('#sz-nt-list'))) return;
    closeSheet();
  }, true);

  window.__szNotes = {
    list: function () { return load(); },
    count: function () { return notesFor(dirKey).length; },
    mode: function (v) { if (typeof v === 'boolean') mode = v; return mode; },
    jump: jumpTo,
    openList: openList,
    key: function () { return dirKey; },
    clear: function () { var a = load(); delete a[dirKey]; persist(a); paint(); updateListBtn(); }
  };
})();
