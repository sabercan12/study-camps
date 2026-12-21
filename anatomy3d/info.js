/* كلام المحاضرة: جملة إنجليزي وجنبها توضيح بالمصري */
(function () {
  var sheet = document.getElementById('sheet');
  var partAr = document.getElementById('part-ar');
  var info = document.getElementById('info');
  if (!sheet || !partAr || !info) return;

  var data = null, loading = null, shown = null, busy = false;

  function load() {
    if (!loading) {
      loading = fetch('info/info.json')
        .then(function (r) { return r.json(); })
        .then(function (j) { data = j; return j; })
        .catch(function () { data = {}; return {}; });
    }
    return loading;
  }

  function state() {
    try { return (window.__anat && window.__anat.state()) || null; } catch (e) { return null; }
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render() {
    var s = state();
    if (!s || !s.selected || !s.model) { info.hidden = true; shown = null; return; }
    var key = s.model + '/' + s.selected;
    if (key === shown) return;

    info.hidden = false;
    if (!data) {
      info.textContent = '';
      info.appendChild(el('p', 'src', 'Loading the lecture text...'));
      shown = key;
      load().then(function () { shown = null; render(); });
      return;
    }

    var model = data[s.model];
    var entry = model && model.parts ? model.parts[s.selected] : null;
    info.textContent = '';
    shown = key;

    if (!entry) {
      var b0 = el('p', 'badge');
      b0.appendChild(el('b', null, 'Not covered in your lecture.'));
      b0.appendChild(document.createTextNode('الجزء ده موجود في النموذج بس، ومحاضرتك مش بتذكر عنه حاجة.'));
      info.appendChild(b0);
      return;
    }

    if (entry.src) info.appendChild(el('p', 'src', entry.src));

    if (entry.missing) {
      var b = el('p', 'badge');
      b.appendChild(el('b', null, 'Not covered in your lecture.'));
      b.appendChild(document.createTextNode('مفيش في محاضرتك تفاصيل عن الجزء ده، فالشيت بيقول كده بدل ما يكمّل من برّه الملف.'));
      info.appendChild(b);
    }

    (entry.pairs || []).forEach(function (pair, i) {
      var wrap = el('div', 'pair');
      var num = el('span', 'n', String(i + 1));
      wrap.appendChild(num);
      var body = el('div', 'pair-body');
      body.appendChild(el('p', 'en', pair.en));
      body.appendChild(el('p', 'ar', pair.ar));
      wrap.appendChild(body);
      info.appendChild(wrap);
    });

    info.scrollTop = 0;
  }

  function poke() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () {
      busy = false;
      try { render(); } catch (e) {}
    });
  }

  new MutationObserver(poke).observe(partAr, { childList: true, characterData: true, subtree: true });
  new MutationObserver(poke).observe(sheet, { attributes: true, attributeFilter: ['class'] });

  var tries = 0;
  var t = setInterval(function () {
    tries++;
    var s = state();
    if (s && s.ready) { clearInterval(t); load(); }
    if (tries > 80) clearInterval(t);
  }, 250);
  if (state() && state().ready) load();
})();
