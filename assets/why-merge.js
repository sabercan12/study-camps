/* مصدر واحد لتفسيرات اختيارات أسئلة الأناتومي: assets/anat-why.json
   أي صفحة بتعرض أسئلة الأناتومي بتنادي SZ_WHY.load ثم SZ_WHY.apply على بيانات البنك،
   فالشرح بيبان في المراجعة التفاعلية وفي بنك الأسئلة وفي أي صفحة تانية بنفس النص. */
(function () {
  var URL = './assets/anat-why.json';
  var cache = null, state = 0, pending = [];

  function flush() { var q = pending.splice(0); q.forEach(function (f) { try { f(); } catch (e) {} }); }

  function apply(bank) {
    if (!cache || !bank || !bank.subjects) return bank;
    bank.subjects.forEach(function (s) {
      if (!s || s.id !== 'anat') return;
      (s.q || []).forEach(function (q) {
        var w = cache[String(q.n)];
        if (!w) return;
        if (w.ok && w.ok.ar) {
          var base = q.why ? String(q.why) : '';
          if (base.indexOf(w.ok.ar) < 0) q.why = base ? base + ' \u00b7 ' + w.ok.ar : w.ok.ar;
        }
        if (w.bad) {
          q.wo = q.wo || [];
          Object.keys(w.bad).forEach(function (k) {
            var i = Number(k), b = w.bad[k] || {};
            var en = b.en ? String(b.en) : '', ar = b.ar ? String(b.ar) : '';
            if (!en && !ar) return;
            q.wo[i] = en && ar ? en + ' \u00b7 ' + ar : (en || ar);
          });
        }
      });
    });
    return bank;
  }

  window.SZ_WHY = {
    load: function (cb) {
      if (state === 2) { try { cb && cb(); } catch (e) {} return; }
      if (cb) pending.push(cb);
      if (state === 1) return;
      state = 1;
      try {
        fetch(URL, { cache: 'no-cache' }).then(function (r) {
          if (!r.ok) throw new Error('http');
          return r.json();
        }).then(function (j) { cache = j || {}; state = 2; flush(); })
          .catch(function () { state = 0; flush(); });
      } catch (e) { state = 0; flush(); }
    },
    apply: apply,
    data: function () { return cache; }
  };
})();
