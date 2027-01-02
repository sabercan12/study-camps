/* Study Camps PWA - network-first for the page, cache-first for hashed assets,
   plus a files cache for the PDFs that survives deploys so the app works with no signal */
const CACHE = 'camps-v953';
const FILES = 'camps-files-v1';
const SHELL = ['./', 'index.html', 'privacy.html', 'terms.html', 'group-qr.html', 'assets/whatsapp-group-qr.svg', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'assets/playfair-600.woff2', 'assets/qbank.json', 'assets/models.json',
  'assets/summaries.json', 'assets/lecquiz.json', 'assets/examdates.json', 'assets/exams.json', 'assets/search/index.json', 'assets/bored.json',
  'assets/index-CNyg3Q7q-v25.js', 'assets/index-tAYXuxsf-v2.css',
  'prayer/', 'prayer/index.html', 'prayer/assets/index-BHzAWVNM.js', 'prayer/assets/index-DY9vHPc5.css',
  'prayer/assets/ReadexPro-arabic-DiwT_uOQ.woff2', 'prayer/assets/ReadexPro-latin--ekFhJJC.woff2',
  'assets/fonts/tajawal-400-arabic.woff2',
  'assets/fonts/tajawal-400-latin.woff2',
  'assets/fonts/tajawal-500-arabic.woff2',
  'assets/fonts/tajawal-500-latin.woff2',
  'assets/fonts/tajawal-700-arabic.woff2',
  'assets/fonts/tajawal-700-latin.woff2',
  'assets/fonts/tajawal-800-arabic.woff2',
  'assets/fonts/tajawal-800-latin.woff2', 'grade.js', 'explain.js', 'pairs.js', 'bored.js', 'gloss.js', 'planfit.js', 'motiv.js', 'motiv2.js', 'signin.js', 'install.js', 'preview-camp-account.css', 'preview-camp-account.js', 'ethics-mistakes.html', 'exam-night.html', 'essay.html', 'plan24.js', 'ethics-mistakes.html', 'mindnight.html', 'assets/mindnight-nursing.json', 'assets/mindnight-micro.json', 'assets/mindnight-physiology.json', 'assets/mindnight-english.json', 'assets/mindnight-biochem.json', 'top50.html', 'assets/why-merge.js', 'assets/top50-fund.json', 'pastyear.html', 'assets/pastyear-fund.json', 'terms.html'];

/* ==== الملفات اللي لازم تبقى على الجهاز: كل الملخصات والمراجعات والبنك ==== */
/* القائمة بتتقرا من summaries.json و qbank.json وقت التشغيل، فمش محتاجة تتكتب هنا */
/* أي تحميل ليه سقف وقت، عشان ملف بطيء ميوقفش التنزيل كله */
function grab(cache, u, mode) {
  var ctrl = null, t = null;
  try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
  var opts = { cache: mode || 'reload' };
  if (ctrl) { opts.signal = ctrl.signal; t = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 60000); }
  return fetch(new Request(u, opts))
    .then(function (r) { if (t) clearTimeout(t); if (r && r.ok) return cache.put(u, r); })
    .catch(function () { if (t) clearTimeout(t); });
}
function readJSON(u) {
  return caches.match(u, { ignoreSearch: true })
    .then(hit => (hit ? hit.json() : fetch(u, { cache: 'no-store' }).then(r => r.json())))
    .catch(() => null);
}
function collect(o, out) {
  if (Array.isArray(o)) { o.forEach(v => collect(v, out)); return; }
  if (o && typeof o === 'object') { Object.keys(o).forEach(k => collect(o[k], out)); return; }
  if (typeof o !== 'string' || !/\.pdf$/i.test(o)) return;
  /* شرح الأناتومي: ملفات كبيرة (17 ميجا وأكتر) — بتتفتح أونلاين عند الطلب، مش بتنزل مع التحميل الجماعي */
  if (o.indexOf('assets/anatomy/') === 0) return;
  out.add(o.indexOf('/') >= 0 ? o : 'assets/summaries/' + o);
}
function fileList() {
  /* القايمة بقت من assets/files.json: الملفات اللي موجودة فعلًا بس،
     عشان العدّ ما يعدّش حاجات مش موجودة وما ينزّلش حاجة عبث */
  return readJSON('assets/files.json').then(j => {
    if (j && Array.isArray(j.files) && j.files.length) return j.files;
    return Promise.all([readJSON('assets/summaries.json'), readJSON('assets/qbank.json')]).then(([s, q]) => {
      const out = new Set();
      collect(s, out); collect(q, out);
      return Array.from(out);
    });
  });
}
function topUp() {
  return caches.open(FILES).then(c => fileList().then(list => {
    return list.reduce((p, u) => p.then(() =>
      c.match(u, { ignoreSearch: true }).then(hit => {
        if (hit) return;
        return grab(c, u);
      })
    ), Promise.resolve());
  })).catch(() => {});
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(SHELL.map(u => grab(cache, u))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FILES && /^camps-/.test(k)).map(k => caches.delete(k))))
      /* مسح أي ملف أناتومي محفوظ على جهاز الطالب من الكاش الدائم للملفات */
      .then(() => caches.open(FILES))
      .then(c => c.keys())
      .then(reqs => Promise.all(reqs.filter(r => /anat/i.test(r.url)).map(r => caches.open(FILES).then(c => c.delete(r)))))
      .then(() => self.clients.claim())
  );
});
function tell(msg) {
  return self.clients.matchAll({ includeUncontrolled: true }).then(cs => cs.forEach(c => { try { c.postMessage(msg); } catch (e) {} }));
}
self.addEventListener('message', event => {
  /* التحميل الجماعي اتشال: الملف بينزل لما الطالب يفتحه بس */
  if (event.data === 'sz-files-count') {
    event.waitUntil(fileList().then(list => caches.open(FILES).then(c =>
      Promise.all(list.map(u => c.match(u, { ignoreSearch: true }).then(h => !!h)))
        .then(hits => tell({ type: 'sz-files', total: list.length, saved: hits.filter(Boolean).length }))
    )).catch(() => {}));
  }
  /* الصفحة بتطلب من العامل الجديد ياخد الخدمة فورًا بدل ما يفضل مستني */
  if (event.data === 'sz-takeover') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/visitor-test\.html$/.test(url.pathname)) { return; }
  if (/\/assets\/notices\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/rank\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/members\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/progress\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/admin\.v1\.bin$/.test(url.pathname)) { return; }
  if (/\/assets\/students\.json$/.test(url.pathname)) { return; }
  /* المعسكرات بتتغير من الإدارة في أي وقت: لازم تيجي من الشبكة على طول */
  if (/\/assets\/camps\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/lecids\.json$/.test(url.pathname)) { return; }
  if (/\/assets\/models\.json$/.test(url.pathname)) { return; }
  /* خرائط المايند: الشبكة الأول (عشان أي تعديل يبان على طول) والكاش بديل لو مفيش نت */
  if (/\/assets\/mindnight-.*\.json$/.test(url.pathname)) {
    event.respondWith(
      fetch(event.request).then(r => {
        if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(event.request, copy)).catch(() => {}); }
        return r;
      }).catch(() => caches.match(event.request, { ignoreSearch: true }).then(hit => hit || caches.match('assets/mindnight-nursing.json', { ignoreSearch: true })))
    );
    return;
  }
  if (/\/version\.json$/.test(url.pathname)) { return; }
  /* صفحة الأرقام العشوائية: لا تتخزن أبداً */
  if (/\/stats-/.test(url.pathname)) { return; }
  /* الشِل بيتحفظ باسم index.html بس لما تكون الفتحة على التطبيق نفسه بالظبط.
     أي صفحة تانية (PDF، صفحة الصلاة، صفحة الإحصائيات) بتتحفظ بلينكها، عشان ما تدوسش على شِل التطبيق. */
  const scopePath = new URL(self.registration.scope).pathname;
  const isPrayer = url.pathname === scopePath + 'prayer/' || url.pathname === scopePath + 'prayer/index.html';
  const isApp = !isPrayer && (url.pathname === scopePath || url.pathname === scopePath + 'index.html');
  if (event.request.mode === 'navigate') {
    if (isApp || isPrayer) {
      // صفحة الصلاة ليها شِل لوحدها، والباقي بيروح لشِل التطبيق.
      const shell = isPrayer ? 'prayer/index.html' : 'index.html';
      event.respondWith(
        fetch(new Request(event.request.url, { cache: 'no-cache' })).then(response => {
          if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(shell, copy)); }
          return response;
        }).catch(() => caches.match(shell, { ignoreSearch: true }))
      );
      return;
    }
    // أي حاجة تانية بتتفتح (PDF أو صفحة لوحدها): بتتحفظ بنفس اللينك، وأوفلاين بترجع من الكاش
    event.respondWith(
      fetch(new Request(event.request.url, { cache: 'no-cache' })).then(response => {
        /* بعض الاستضافات (زي Cloudflare Pages) بتحوّل privacy.html لـ/privacy بـ308.
           الرد المتابَع (redirected) لو رجع للتنقّل نفسه المتصفح بيرفضه، فبنلفّه في رد جديد
           بنفس المحتوى والهيدرز من غير علامة الـredirect. */
        let out = response;
        if (response.redirected) {
          try { out = new Response(response.body, { status: response.status, statusText: response.statusText, headers: response.headers }); }
          catch (e) { out = response; }
        }
        if (out.ok) { const copy = out.clone(); caches.open(FILES).then(c => c.put(event.request, copy)).catch(() => {}); }
        return out;
      }).catch(() => caches.match(event.request, { ignoreSearch: true }).then(hit => hit || caches.match('index.html', { ignoreSearch: true })))
    );
    return;
  }
  /* المانيفست: لازم من الشبكة الأول، لأن التطبيق المثبّت بياخد اتجاه الشاشة منه وقت التثبيت.
     لو الكاش القديم خدم نسخة قديمة، التثبيت الجديد بيقفل الشاشة على الوضع القديم. */
  if (/\/manifest\.webmanifest$/.test(url.pathname)) {
    event.respondWith(
      fetch(new Request(event.request.url, { cache: 'no-cache' }))
        .then(r => {
          if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(event.request, copy)).catch(() => {}); return r; }
          return caches.match(event.request, { ignoreSearch: true }).then(hit => hit || r);
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then(hit => hit || Response.error()))
    );
    return;
  }
  /* ملفات JSON (زي summaries.json) بتتغير مع كل نشر: نجيبها من الشبكة الأول
     ونحتفظ بالنسخة القديمة للأوفلاين بس، عشان ما تعلقش على نسخة قديمة */
  if (/\.json$/i.test(url.pathname)) {
    event.respondWith(
      fetch(new Request(event.request.url, { cache: 'no-cache' }))
        .then(r => {
          if (r && r.ok) { const copy = r.clone(); caches.open(FILES).then(c => c.put(event.request, copy)); return r; }
          return caches.match(event.request, { ignoreSearch: true }).then(hit => hit || r);
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then(hit => hit || Response.error()))
    );
    return;
  }
  /* أي ملف عليه ?v= رقم البناء بيتغير مع كل نشر: لازم من الشبكة، والكاش للأوفلاين بس.
     من غير ده الكاش القديم بيفضل يخدم نسخة قديمة للأبد لأن البحث بيتجاهل الـ?v */
  if (/[?&]v=/.test(url.search)) {
    event.respondWith(
      fetch(new Request(event.request.url, { cache: 'no-cache' }))
        .then(r => {
          if (r && r.ok) { const copy = r.clone(); caches.open(FILES).then(c => c.put(event.request, copy)).catch(() => {}); return r; }
          return caches.match(event.request, { ignoreSearch: true }).then(hit => hit || r);
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then(hit => hit || Response.error()))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(hit => {
      if (hit) {
        // الملفات بتتحدث في الخلفية لما يكون فيه نت، والقديم بيفضل شغال أوفلاين
        if (/\.pdf$/i.test(url.pathname)) {
          tell({ type: 'sz-dl', state: 'start', url: event.request.url });
          fetch(new Request(event.request.url, { cache: 'reload' })).then(r => {
            if (r && r.ok) caches.open(FILES).then(c => c.put(event.request, r.clone())).then(() => tell({ type: 'sz-dl', state: 'done', url: event.request.url }));
          }).catch(() => { tell({ type: 'sz-dl', state: 'fail', url: event.request.url }); });
        }
        return hit;
      }
      const isPdf = /\.pdf$/i.test(url.pathname);
      if (isPdf) tell({ type: 'sz-dl', state: 'start', url: event.request.url });
      return fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          return caches.open(FILES).then(c => c.put(event.request, copy)).then(() => {
            if (isPdf) tell({ type: 'sz-dl', state: 'done', url: event.request.url });
            return response;
          }).catch(() => response);
        }
        if (isPdf) tell({ type: 'sz-dl', state: 'done', url: event.request.url });
        return response;
      });
    })
  );
});

// التنبيهات: لما يدوس على التنبيه يفتح التطبيق (أو يرجّع التاب المفتوح).
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of list) {
      if ('focus' in client) return client.focus();
    }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
