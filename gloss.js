/* ===== قاموس الكلمات: دوس على أي كلمة إنجليزي في الملخص يطلع معناها =====
   المعاني من حاجتين بس: ملخصاته هو (سطر إنجليزي قصير وجنبه العربي)،
   ومصطلحات طبية من مرجع (عنوان المقال بالعربي في ويكيبيديا العربية).
   كلمة مش موجودة = «مش عارف معناها»، مفيش ترجمة آلية ولا تخمين. */
(function () {
  'use strict';
  if (window.__szGlossLoaded) return;
  window.__szGlossLoaded = 1;

  var G = null, GLOAD = false, WAIT = [], curSlug = '', curData = null, pop = null;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function slugOf() {
    var a = document.getElementById('sz-sum-pdf');
    var href = a ? String(a.getAttribute('href') || '') : '';
    if (!/\.pdf($|\?)/i.test(href)) return '';
    return href.split('?')[0].split('/').pop().replace(/\.pdf$/i, '');
  }
  function loadGloss(cb) {
    if (G) return cb();
    WAIT.push(cb);
    if (GLOAD) return;
    GLOAD = true;
    fetch('./assets/glossary.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { G = (j && j.t) || {}; })
      .catch(function () { G = {}; })
      .then(function () { GLOAD = false; var w = WAIT; WAIT = []; w.forEach(function (f) { try { f(); } catch (e) {} }); });
  }

  var CSS = ''
    + '#sz-glos-pop{position:fixed;z-index:2147483000;max-width:min(280px,86vw);background:#fff;border:1px solid #cfe5da;border-radius:14px;box-shadow:0 10px 30px rgba(6,40,26,.22);padding:10px 12px;direction:rtl;font-family:inherit;display:none}'
    + '#sz-glos-pop.on{display:block}'
    + '#sz-glos-pop .gw{display:block;font-size:12px;font-weight:800;color:#4a6572;direction:ltr;text-align:left;word-break:break-word}'
    + '#sz-glos-pop .gm{display:block;font-size:15px;font-weight:800;color:#0f5132;margin-top:3px;line-height:1.5}'
    + '#sz-glos-pop .gs{display:block;font-size:10.5px;color:#6b8b7d;margin-top:5px}'
    + '#sz-glos-pop .gn{display:block;font-size:12.5px;color:#8c2f2f;line-height:1.7;margin-top:3px}'
    + 'html[data-sz-theme="dark"] #sz-glos-pop{background:#12241d;border-color:#2c5245;box-shadow:0 10px 30px rgba(0,0,0,.5)}'
    + 'html[data-sz-theme="dark"] #sz-glos-pop .gw{color:#9fb5ab}'
    + 'html[data-sz-theme="dark"] #sz-glos-pop .gm{color:#a8e6c8}'
    + 'html[data-sz-theme="dark"] #sz-glos-pop .gs{color:#8fb3a6}'
    + 'html[data-sz-theme="dark"] #sz-glos-pop .gn{color:#ffb4ac}'
    + '.sz-gw{position:absolute;background:transparent;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.sz-gw.on{background:rgba(29,138,107,.18);border-radius:3px}';

  function css() {
    if (document.getElementById('sz-glos-css')) return;
    var s = document.createElement('style');
    s.id = 'sz-glos-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function popup() {
    if (pop) return pop;
    pop = el('div');
    pop.id = 'sz-glos-pop';
    document.body.appendChild(pop);
    document.addEventListener('click', function (e) {
      if (!pop || !pop.classList.contains('on')) return;
      if (pop.contains(e.target)) return;
      hide();
    }, true);
    return pop;
  }
  function hide() {
    if (pop) pop.classList.remove('on');
    var on = document.querySelectorAll('.sz-gw.on');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('on');
  }

  function show(btn, word) {
    popup();
    hide();
    btn.classList.add('on');
    var key = word.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
    var rec = (G || {})[key] || (G || {})[word.toLowerCase()] || null;
    pop.innerHTML = '';
    pop.appendChild(el('span', 'gw', word));
    if (rec && rec.a) {
      pop.appendChild(el('span', 'gm', rec.a));
      pop.appendChild(el('span', 'gs', rec.s === 's' ? 'من ملخصاتك' : 'مصطلح طبي — مرجع: ويكيبيديا العربية'));
    } else {
      pop.appendChild(el('span', 'gn', 'مش عارف معنى الكلمة دي — مفيش عندي معنى موثوق ليها، ومش هخمّن.'));
    }
    pop.classList.add('on');
    var r = btn.getBoundingClientRect();
    var w = pop.offsetWidth || 240, h = pop.offsetHeight || 90;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var top = r.top - h - 10;
    if (top < 8) top = r.bottom + 10;
    if (top + h > window.innerHeight - 8) top = window.innerHeight - h - 8;
    if (top < 8) top = 8;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(8, top) + 'px';
  }

  function paint() {
    var box = document.getElementById('sz-sum-pages');
    if (!box || !curData || !curData.p) return;
    var imgs = box.querySelectorAll('img.sz-sum-page');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i], page = curData.p[i];
      if (!page || !page.length) continue;
      var host = img.parentNode;
      if (!host || !host.classList || !host.classList.contains('sz-pg')) {
        host = el('div', 'sz-pg');
        host.style.position = 'relative';
        img.parentNode.insertBefore(host, img);
        host.appendChild(img);
      }
      if (host.querySelector('.sz-gw')) continue;
      for (var j = 0; j < page.length; j++) {
        var w = page[j];
        var b = el('button', 'sz-gw');
        b.type = 'button';
        b.style.left = w[0] + '%'; b.style.top = w[1] + '%';
        b.style.width = w[2] + '%'; b.style.height = w[3] + '%';
        b.setAttribute('aria-label', w[4]);
        (function (word) { b.addEventListener('click', function (ev) { ev.stopPropagation(); show(b, word); }); })(w[4]);
        host.appendChild(b);
      }
    }
  }

  function watch() {
    css();
    setInterval(function () {
      var v = document.getElementById('sz-sum-view');
      if (!v || !v.classList.contains('is-open')) return;
      var slug = slugOf();
      if (!slug) return;
      if (slug !== curSlug) { curSlug = slug; curData = null; }
      if (curData) { paint(); return; }
      var box = document.getElementById('sz-sum-pages');
      if (!box || !box.querySelector('img.sz-sum-page')) return;
      var s = slug;
      loadGloss(function () {
        fetch('./assets/gloss/' + encodeURIComponent(s) + '.json', { cache: 'no-cache' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) { if (curSlug === s) { curData = d; paint(); } })
          .catch(function () {});
      });
    }, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();
