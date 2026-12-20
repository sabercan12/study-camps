/* ===== زهقان؟!👀 — حاجات هو بيحطها لنفسه: صوت وفيديو =====
   كل حاجة بتتخزن على الجهاز نفسه (localStorage)، ومفيش أي طلب شبكة هنا خالص. */
(function () {
  'use strict';
  if (window.__szBoredLoaded) return;
  window.__szBoredLoaded = 1;

  var PANEL = 'sz-bored-panel', CARD = 'sz-bored-card', KEY = 'camps3.bored.v1';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function uid() { return 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function fixUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return 'https://' + u;
    return '';
  }
  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }

  var CSS = ''
    + '#sz-bored-card{box-sizing:border-box;width:100%;min-height:44px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #cfe5da;border-radius:12px;padding:7px 10px;margin:0 0 8px;direction:rtl;text-align:right;font-family:inherit;cursor:pointer}'
    + 'html[data-sz-theme="dark"] #sz-bored-card{background:#12241d;border-color:#25463a}'
    + '#sz-bored-card .a-ic{font-size:10px;font-weight:800;color:#0f5132;background:#e9f7ef;border-radius:8px;padding:3px 6px;line-height:1.2}'
    + 'html[data-sz-theme="dark"] #sz-bored-card .a-ic{color:#a8e6c8;background:#1b3229}'
    + '#sz-bored-card .a-t{display:block;font-size:12.5px;font-weight:800;color:#0f5132;line-height:1.35}'
    + 'html[data-sz-theme="dark"] #sz-bored-card .a-t{color:#a8e6c8}'
    + '#sz-bored-card .a-s{display:block;font-size:10.5px;color:#4a6572;line-height:1.35;margin-top:1px}'
    + 'html[data-sz-theme="dark"] #sz-bored-card .a-s{color:#9fb5ab}'
    + '#' + PANEL + '{position:fixed;inset:0;z-index:99995;display:none;flex-direction:column;background:#eef4f0}'
    + '#' + PANEL + '.is-open{display:flex}'
    + '#' + PANEL + ' .z-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #d7e8df}'
    + '#' + PANEL + ' .z-top strong{font-size:14px;color:#0f5132;flex:1;text-align:center}'
    + '#' + PANEL + ' .z-back{border:1px solid #cfe5da;background:#f3faf6;color:#0f5132;border-radius:10px;padding:7px 10px;font:inherit;font-size:12px;font-weight:700}'
    + '#' + PANEL + ' .z-body{flex:1;overflow:auto;padding:12px 12px 30px;display:block}'
    + '#' + PANEL + ' .z-card{background:#fff;border:1px solid #d7e8df;border-radius:14px;padding:12px;margin:0 0 10px}'
    + '#' + PANEL + ' .z-empty{text-align:center;padding:26px 10px;color:#4a6572}'
    + '#' + PANEL + ' .z-empty .ic{font-size:30px;display:block;margin-bottom:8px}'
    + '#' + PANEL + ' .z-empty b{display:block;font-size:14px;color:#0f5132;margin-bottom:6px}'
    + '#' + PANEL + ' .z-empty p{font-size:12px;line-height:1.7;margin:0}'
    + '#' + PANEL + ' .z-item{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #d7e8df;border-radius:12px;padding:10px;margin:0 0 8px}'
    + '#' + PANEL + ' .z-item .z-open{flex:1;text-align:right;background:none;border:0;font:inherit;padding:0;cursor:pointer}'
    + '#' + PANEL + ' .z-item .t{display:block;font-size:13px;font-weight:800;color:#0f5132;line-height:1.4;word-break:break-word}'
    + '#' + PANEL + ' .z-item .h{display:block;font-size:10.5px;color:#4a6572;margin-top:2px;word-break:break-all}'
    + '#' + PANEL + ' .z-kind{font-size:10px;font-weight:800;border-radius:8px;padding:3px 6px;line-height:1.2;white-space:nowrap}'
    + '#' + PANEL + ' .z-kind.audio{color:#1d5b8a;background:#e8f1f9}'
    + '#' + PANEL + ' .z-kind.video{color:#7a3d8a;background:#f4ecf7}'
    + '#' + PANEL + ' .z-mini{border:1px solid #cfe5da;background:#f7fbf9;color:#0f5132;border-radius:9px;padding:6px 8px;font:inherit;font-size:11px;font-weight:700}'
    + '#' + PANEL + ' .z-mini.del{color:#8c2f2f;border-color:#e7c6c6;background:#fff8f8}'
    + '#' + PANEL + ' .z-add{width:100%;border:0;border-radius:14px;padding:13px;font:inherit;font-size:14px;font-weight:800;background:#0f5132;color:#fff}'
    + '#' + PANEL + ' .z-lab{display:block;font-size:11.5px;font-weight:800;color:#0f5132;margin:10px 0 5px}'
    + '#' + PANEL + ' .z-in{width:100%;box-sizing:border-box;border:1px solid #cfe5da;border-radius:11px;padding:10px;font:inherit;font-size:13px;background:#fff;color:#20342c;direction:rtl}'
    + '#' + PANEL + ' .z-in[dir="ltr"]{direction:ltr;text-align:left}'
    + '#' + PANEL + ' .z-pick{display:flex;gap:8px;margin-top:6px}'
    + '#' + PANEL + ' .z-pick button{flex:1;border:1px solid #cfe5da;background:#f7fbf9;color:#0f5132;border-radius:11px;padding:10px;font:inherit;font-size:12.5px;font-weight:800}'
    + '#' + PANEL + ' .z-pick button.on{background:#0f5132;color:#fff;border-color:#0f5132}'
    + '#' + PANEL + ' .z-err{font-size:11.5px;line-height:1.7;color:#8a4a2f;background:#fff8f2;border:1px solid #f0d9c6;border-radius:11px;padding:9px;margin-top:8px}'
    + '#' + PANEL + ' .z-note{font-size:11px;line-height:1.7;color:#5b6f66;margin:10px 0 0}'
    + '#' + PANEL + ' .z-row{display:flex;gap:8px;margin-top:10px}'
    + '#' + PANEL + ' .z-row button{flex:1;border:0;border-radius:12px;padding:11px;font:inherit;font-size:13px;font-weight:800}'
    + '#' + PANEL + ' .z-save{background:#0f5132;color:#fff}'
    + '#' + PANEL + ' .z-cancel{background:#eef4f0;color:#0f5132;border:1px solid #cfe5da}'
    + 'html[data-sz-theme="dark"] #' + PANEL + '{background:#0b1512}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-top{background:#0f1d18;border-bottom-color:#1e3a30}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-top strong{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-back{background:#12241d;border-color:#2a4a3d;color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-card{background:#0f1d18;border-color:#1e3a30}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-item{background:#12241d;border-color:#25463a}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-item .t{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-item .h{color:#9fb5ab}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-note{color:#9fb5ab}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-lab{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-in{background:#0b1512;border-color:#25463a;color:#dff3e8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-mini{background:#12241d;border-color:#2a4a3d;color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-mini.del{background:#2a1414;border-color:#5a2a2a;color:#ff9d94}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-empty{color:#9fb5ab}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-empty b{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-pick button{background:#12241d;border-color:#25463a;color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #' + PANEL + ' .z-pick button.on{background:#1e7a50;color:#fff;border-color:#1e7a50}'
  function injectCSS() {
    if (document.getElementById('sz-bored-css')) return;
    var s = document.createElement('style');
    s.id = 'sz-bored-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var REPO_URL = './assets/bored.json';
  var repo = { state: 'idle', items: [] };
  function loadRepo() {
    if (repo.state === 'ok' || repo.state === 'loading') return;
    repo.state = 'loading';
    fetch(REPO_URL, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      var list = (j && j.items) || [];
      repo.items = list.filter(function (x) { return x && (x.url || x.file); }).map(function (x, i) {
        return { id: 'r' + i, label: x.label ? String(x.label) : '', title: String(x.title || 'بدون اسم'),
          url: x.url ? (fixUrl(x.url) || String(x.url)) : '',
          file: x.file ? String(x.file) : '',
          embed: x.embed ? String(x.embed) : '',
          kind: x.type === 'video' ? 'video' : 'audio',
          source: x.source ? String(x.source) : '',
          length: x.length ? String(x.length) : '',
          note: x.note ? String(x.note) : '',
          from: 'repo' };
      });
      repo.state = 'ok';
    }).catch(function () { repo.state = 'err'; }).then(function () { render(); buildCard(); });
  }
  var st = { mode: 'list', editId: null, kind: 'audio', err: '', title: '', url: '' };

  function panel() {
    injectCSS();
    var p = document.getElementById(PANEL);
    if (p) return p;
    p = document.createElement('div');
    p.id = PANEL;
    p.setAttribute('dir', 'rtl');
    p.innerHTML = '<div class="z-top"><button type="button" class="z-back" id="sz-z-close">\u2192 رجوع</button><strong>زهقان؟!👀</strong></div><div class="z-body" id="sz-z-body"></div>';
    document.body.appendChild(p);
    p.querySelector('#sz-z-close').addEventListener('click', function () {
      p.classList.remove('is-open');
      try { document.documentElement.style.overflow = ''; } catch (e) {}
    });
    return p;
  }
  function open() {
    var p = panel();
    p.classList.add('is-open');
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    st.mode = 'list'; st.editId = null; st.err = ''; st.title = ''; st.url = '';
    loadRepo();
    render();
  }
  function body() { return document.getElementById('sz-z-body'); }

  function render() {
    var b = body();
    if (!b) return;
    b.innerHTML = '';
    var items = load();
    var all = repo.items.concat(items);
    if (st.mode === 'form') { renderForm(b); return; }
    if (!all.length) {
      var e = el('div', 'z-card');
      var em = el('div', 'z-empty');
      em.appendChild(el('span', 'ic', '\u{1F636}\u200D\u{1F4A8}'));
      em.appendChild(el('b', null, 'لسه مفيش حاجة هنا'));
      em.appendChild(el('p', null, 'لما تزهق، اضغط ضيف وحط لينك أغنية أو فيديو يعجبك، وسمّيه أي اسم. كل حاجة بتتخزن على تليفونك انت بس.'));
      e.appendChild(em);
      b.appendChild(e);
    } else {
      all.forEach(function (it) {
        if (it.from === 'repo' && it.embed && !it.file) {
          var vb = el('div', 'z-item z-video');
          vb.style.cssText = 'display:block';
          var vh = el('div');
          vh.style.cssText = 'display:flex;align-items:flex-start;gap:8px;width:100%';
          var vtx = el('div');
          vtx.style.cssText = 'flex:1;min-width:0;text-align:right';
          if (it.label) {
            var lb2 = el('span', 't', it.label);
            vtx.appendChild(lb2);
          }
          var tt2 = el('span', 'h', it.title);
          tt2.style.cssText = 'display:block;font-size:11px;line-height:1.6;color:#4a6572;margin-top:3px;word-break:break-word';
          vtx.appendChild(tt2);
          if (it.source) {
            var src2 = el('span', 'h', it.source);
            src2.style.cssText = 'display:block;font-size:10.5px;color:#7d9a8f;margin-top:3px';
            vtx.appendChild(src2);
          }
          vh.appendChild(vtx);
          vh.appendChild(el('span', 'z-kind video', 'فيديو'));
          vb.appendChild(vh);
          var slot = el('div');
          slot.style.cssText = 'width:100%;margin-top:8px';
          var playBtn = el('button', 'z-mini', '\u25B6\uFE0F شغّله هنا');
          playBtn.type = 'button';
          playBtn.style.cssText = 'width:100%;padding:10px';
          playBtn.addEventListener('click', function () {
            slot.innerHTML = '';
            var fr = document.createElement('iframe');
            fr.src = it.embed + (it.embed.indexOf('?') >= 0 ? '&' : '?') + 'autoplay=1&playsinline=1&rel=0';
            fr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
            fr.setAttribute('allowfullscreen', '');
            fr.setAttribute('loading', 'lazy');
            fr.style.cssText = 'width:100%;aspect-ratio:9/16;max-height:70vh;border:0;border-radius:12px;background:#000';
            slot.appendChild(fr);
            playBtn.remove();
          });
          slot.appendChild(playBtn);
          vb.appendChild(slot);
          b.appendChild(vb);
          return;
        }
        if (it.from === 'repo' && it.file) {
          var blk = el('div', 'z-item z-media');
          var head2 = el('div');
          head2.style.cssText = 'flex:1;text-align:right;min-width:0';
          var kk = el('span', 'z-kind ' + (it.kind === 'video' ? 'video' : 'audio'), it.kind === 'video' ? 'فيديو' : 'صوت');
          head2.appendChild(el('span', 't', it.label || it.title));
          var meta = el('span', 'h', [it.source, it.length].filter(Boolean).join(' \u00b7 '));
          head2.appendChild(meta);
          blk.appendChild(head2);
          blk.appendChild(kk);
          var wrap2 = el('div');
          wrap2.style.cssText = 'flex:0 0 100%;width:100%;margin-top:8px';
          if (it.note) {
            var nt = el('p', 'z-note', it.note);
            nt.style.cssText = 'margin:0 0 8px;color:#4a6572;font-size:11.5px;line-height:1.7';
            wrap2.appendChild(nt);
          }
          var au = el('audio');
          au.controls = true;
          au.preload = 'metadata';
          au.style.cssText = 'width:100%';
          au.src = it.file;
          wrap2.appendChild(au);
          blk.appendChild(wrap2);
          blk.style.flexWrap = 'wrap';
          b.appendChild(blk);
          return;
        }
        var row = el('div', 'z-item');
        var k = el('span', 'z-kind ' + (it.kind === 'video' ? 'video' : 'audio'), it.kind === 'video' ? 'فيديو' : 'صوت');
        row.appendChild(k);
        var op = el('button', 'z-open');
        op.type = 'button';
        op.appendChild(el('span', 't', it.title || 'بدون اسم'));
        var h = hostOf(it.url);
        op.appendChild(el('span', 'h', h || it.url));
        op.addEventListener('click', function () {
          try { window.open(it.url, '_blank', 'noopener,noreferrer'); } catch (err) { try { location.href = it.url; } catch (e2) {} }
        });
        row.appendChild(op);
        if (it.from === 'repo') {
          var tg = el('span', 'z-kind audio', 'من التطبيق');
          tg.style.cssText = 'color:#4a6572;background:#eef4f0';
          row.appendChild(tg);
          b.appendChild(row);
          return;
        }
        var ed = el('button', 'z-mini', 'تعديل');
        ed.type = 'button';
        ed.addEventListener('click', function () { st.mode = 'form'; st.editId = it.id; st.kind = it.kind === 'video' ? 'video' : 'audio'; st.err = ''; st.title = it.title || ''; st.url = it.url || ''; render(); });
        row.appendChild(ed);
        var dl = el('button', 'z-mini del', 'مسح');
        dl.type = 'button';
        dl.addEventListener('click', function () {
          var list = load().filter(function (x) { return x.id !== it.id; });
          save(list); render(); buildCard();
        });
        row.appendChild(dl);
        b.appendChild(row);
      });
    }
    var add = el('button', 'z-add', st.mode === 'form' ? 'ضيف' : '\uFF0B ضيف حاجة');
    add.type = 'button';
    add.id = 'sz-z-add';
    add.addEventListener('click', function () { st.mode = 'form'; st.editId = null; st.kind = 'audio'; st.err = ''; st.title = ''; st.url = ''; render(); });
    b.appendChild(add);
    if (all.length) b.appendChild(el('p', 'z-note', arNum(all.length) + ' حاجة — اللي جاي من التطبيق بيفتح عند الكل، واللي انت ضفته محفوظ على الجهاز ده بس.'));
  }

  function renderForm(b) {
    var items = load();
    var editing = null;
    if (st.editId) items.forEach(function (x) { if (x.id === st.editId) editing = x; });
    var card = el('div', 'z-card');
    card.appendChild(el('span', 'z-lab', 'الاسم'));
    var ti = el('input', 'z-in');
    ti.type = 'text';
    ti.id = 'sz-z-title';
    ti.placeholder = 'مثلاً: أغنية بسمعها لما أزهق';
    ti.value = st.title || (editing ? (editing.title || '') : '');
    card.appendChild(ti);

    card.appendChild(el('span', 'z-lab', 'اللينك'));
    var ui = el('input', 'z-in');
    ui.type = 'url';
    ui.id = 'sz-z-url';
    ui.setAttribute('dir', 'ltr');
    ui.placeholder = 'https://…';
    ui.value = st.url || (editing ? (editing.url || '') : '');
    card.appendChild(ui);

    card.appendChild(el('span', 'z-lab', 'نوعه'));
    var pick = el('div', 'z-pick');
    [['audio', 'صوت'], ['video', 'فيديو']].forEach(function (k) {
      var btn = el('button', st.kind === k[0] ? 'on' : '', k[1]);
      btn.type = 'button';
      btn.id = 'sz-z-kind-' + k[0];
      btn.addEventListener('click', function () {
        st.title = String((document.getElementById('sz-z-title') || {}).value || '');
        st.url = String((document.getElementById('sz-z-url') || {}).value || '');
        st.kind = k[0]; render();
      });
      pick.appendChild(btn);
    });
    card.appendChild(pick);

    if (st.err) card.appendChild(el('div', 'z-err', st.err));

    var row = el('div', 'z-row');
    var sv = el('button', 'z-save', editing ? 'حفظ التعديل' : 'حفظ');
    sv.type = 'button';
    sv.id = 'sz-z-save';
    sv.addEventListener('click', function () {
      var t = String((document.getElementById('sz-z-title') || {}).value || '').trim();
      var raw = String((document.getElementById('sz-z-url') || {}).value || '').trim();
      var u = fixUrl(raw);
      if (!t) { st.err = 'اكتب اسم للحاجة الأول.'; render(); return; }
      if (!u) { st.err = 'اللينك مش شكله لينك. اكتبه زي https://example.com'; render(); return; }
      var list = load();
      if (editing) {
        list = list.map(function (x) { return x.id === editing.id ? { id: x.id, title: t, url: u, kind: st.kind, ts: x.ts } : x; });
      } else {
        list.unshift({ id: uid(), title: t, url: u, kind: st.kind, ts: Date.now() });
      }
      save(list);
      st.mode = 'list'; st.editId = null; st.err = ''; st.title = ''; st.url = '';
      render(); buildCard();
    });
    row.appendChild(sv);
    var cn = el('button', 'z-cancel', 'إلغاء');
    cn.type = 'button';
    cn.addEventListener('click', function () { st.mode = 'list'; st.editId = null; st.err = ''; render(); });
    row.appendChild(cn);
    card.appendChild(row);
    card.appendChild(el('p', 'z-note', 'بيتخزن على الجهاز ده لوحده. مفيش نت ومفيش أي حاجة بتتبعت.'));
    b.appendChild(card);
  }

  /* الزرار فوق في الهيدر، على الناحية التانية من جرس التنبيهات وزرار الوضع الليلي */
  function buildCard() {
    var links = document.querySelector('.cp-top .sz-hdr-links');
    if (!links) return;
    var btn = document.getElementById('sz-bored-top');
    if (!btn) {
      var side = document.createElement('div');
      side.className = 'sz-hdr-side';
      side.id = 'sz-bored-side';
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'sz-bored-top';
      btn.className = 'sz-hdr-btn';
      btn.style.cssText = 'background:none;border:0;padding:0;cursor:pointer;font:inherit';
      btn.setAttribute('aria-label', 'زهقان؟!');
      var ic = document.createElement('span');
      ic.className = 'sz-hdr-ic';
      ic.textContent = '\uD83D\uDC40';
      var lb = document.createElement('span');
      lb.className = 'sz-hdr-lb';
      lb.textContent = 'زهقان؟!';
      btn.appendChild(ic); btn.appendChild(lb);
      btn.addEventListener('click', open);
      side.appendChild(btn);
      links.appendChild(side);
      return;
    }
    if (!links.contains(btn)) links.appendChild(btn.parentNode);
  }

  injectCSS();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildCard);
  else buildCard();
  [800, 2000, 4000, 7000].forEach(function (ms) { setTimeout(buildCard, ms); });
  try {
    window.__szBored = {
      open: open,
      items: load,
      repoItems: function () { return repo.items; },
      state: function () { return { mode: st.mode, n: load().length }; }
    };
  } catch (e) {}
})();
