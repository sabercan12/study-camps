/* ===== مرتبة الطالب في المعسكر: «انت رقم X من Y» =====
   بتتحسب من عدد محاضرات المعسكر اللي علّم عليها خلصت.
   ملف الترتيب العام فيه درجات مجهولة بس (مرتبة)، مفيهوش أسماء ولا أكواد ولا أجهزة،
   ودرجته هو بتتحسب على جهازه. مفيش رقم بيتعرض من غير ما يبقى ليه معنى. */
(function () {
  var CAMPS = 'camps3.camps.v1', DONE = 'camps2.done.v1';
  var CARD = 'sz-rank-card', SRC = './assets/rank.json';
  var MIN = 5;              /* أقل عدد طلبة يبقى للترتيب معنى */
  var data = null, loading = false, queued = [];

  function js(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function arNum(n) { return new Intl.NumberFormat('ar-EG-u-nu-latn').format(n); }

  /* نفس الهاش اللي بيستخدمه مولّد الملف (FNV-1a 32) — اسم المعسكر مبيطلعش في الملف العام. */
  function fnv(s) {
    var h = 0x811c9dc5, i, c;
    var bytes = [];
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xd800 || c >= 0xe000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else { i++; c = 0x10000 + (((c & 0x3ff) << 10) | (s.charCodeAt(i) & 0x3ff)); bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    for (i = 0; i < bytes.length; i++) { h = (h ^ bytes[i]) >>> 0; h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  function mine() {
    var st = js(CAMPS, null), done = js(DONE, {}) || {};
    if (!st || !st.list) return null;
    var camp = null;
    for (var i = 0; i < st.list.length; i++) if (st.list[i].id === st.active) camp = st.list[i];
    if (!camp) return null;
    var plan = (camp.plan && camp.plan.plan) || {}, ids = Object.keys(plan), d = 0;
    ids.forEach(function (id) { if (done[id]) d++; });
    return { name: String(camp.name || '').slice(0, 40), total: ids.length, d: d };
  }

  function load(cb) {
    if (data) return cb(data);
    queued.push(cb);
    if (loading) return;
    loading = true;
    fetch(SRC, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (j) { data = j; })
      .catch(function () { data = { by_camp: {} }; })
      .then(function () {
        loading = false;
        var q = queued; queued = [];
        q.forEach(function (f) { try { f(data); } catch (e) {} });
      });
  }

  function state(c, rank) {
    var entry = (rank && rank.by_camp && rank.by_camp[fnv(c.name)]) || null;
    var scores = (entry && entry.s) || [];
    var n = scores.length;
    if (!c.total) return { kind: 'noplan' };
    if (c.d === 0) return { kind: 'zero', total: c.total, n: n };
    if (n < MIN) return { kind: 'few', total: c.total, d: c.d, n: n };
    var above = 0, others = 0;
    scores.forEach(function (s) { if (s > c.d) above++; if (s > 0) others++; });
    if (others === 0) return { kind: 'alone', total: c.total, d: c.d, n: n };
    return { kind: 'rank', total: c.total, d: c.d, pos: above + 1, n: n };
  }

  function render() {
    var host = document.querySelector('main.file-card');
    if (!host) return;
    var c = mine();
    var old = document.getElementById(CARD);
    if (!c) { if (old) old.remove(); return; }
    load(function (rank) {
      var s = state(c, rank);
      var card = old || document.createElement('div');
      card.id = CARD;
      var inner = '<div class="rk-h"><strong>\u{1F3C5} مرتبتك في المعسكر</strong><span class="rk-camp"></span></div>';
      if (s.kind === 'zero') {
        inner += '<div class="rk-big rk-muted">لسه مبدأتش في المعسكر ده</div>'
          + '<div class="rk-sub">علّم على أول محاضرة خلصتها، وبعدها بتظهر مرتبتك.</div>';
      } else if (s.kind === 'few') {
        inner += '<div class="rk-big rk-muted">لسه مفيش مرتبة</div>'
          + '<div class="rk-sub">المرتبة بتظهر لما يبقى في المعسكر ' + arNum(MIN) + ' طلبة على الأقل. دلوقتي '
          + arNum(s.n) + '، وانت خلصت ' + arNum(s.d) + ' من ' + arNum(s.total) + ' محاضرة.</div>';
      } else if (s.kind === 'alone') {
        inner += '<div class="rk-big">انت الوحيد اللي عنده تقدم هنا</div>'
          + '<div class="rk-sub">خلصت ' + arNum(s.d) + ' من ' + arNum(s.total) + ' محاضرة. مفيش حد تاني في المعسكر ده عنده تقدم لحد دلوقتي، فمفيش مرتبة تتحسب.</div>';
      } else if (s.kind === 'rank') {
        inner += '<div class="rk-big">انت رقم ' + arNum(s.pos) + ' من ' + arNum(s.n) + '</div>'
          + '<div class="rk-sub">خلصت ' + arNum(s.d) + ' من ' + arNum(s.total) + ' محاضرة في المعسكر.</div>';
      } else {
        inner += '<div class="rk-big rk-muted">المعسكر ده مفيهوش محاضرات</div>'
          + '<div class="rk-sub">مفيش محاضرات في خطة المعسكر، فمفيش حاجة تتحسب عليها مرتبة.</div>';
      }
      if (s.kind !== 'noplan') {
        inner += '<div class="rk-base">المرتبة على عدد محاضرات المعسكر اللي علّمت عليها خلصت. مفيش أسماء ولا أكواد بتظهر لحد.</div>';
      }
      /* نفس الحالة = مفيش إعادة رسم، عشان المراقب ميدخلش في لوب. */
      if (card.__sig === inner && card.parentNode) return;
      card.__sig = inner;
      card.innerHTML = inner;
      var nm = card.querySelector('.rk-camp');
      if (nm) nm.textContent = c.name;
      if (!card.parentNode) {
        var inline = host.querySelector('#szc-inline');
        if (inline && inline.parentNode === host) host.insertBefore(card, inline.nextSibling);
        else host.appendChild(card);
      }
    });
  }

  var CSS = ''
    + 'body:not(.szc-open) #sz-rank-card{display:none}'
    + 'body.szc-open main.file-card>#sz-rank-card{order:2}'
    + '#sz-rank-card{background:#fff;border:1px solid #d7e6dd;border-radius:16px;padding:12px;margin:0 0 12px;box-shadow:0 10px 24px rgba(15,61,45,.07)}'
    + 'html[data-sz-theme="dark"] #sz-rank-card{background:#12241d;border-color:#25463a;box-shadow:0 12px 26px rgba(0,0,0,.4)}'
    + '#sz-rank-card .rk-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}'
    + '#sz-rank-card .rk-h strong{font-size:13px;font-weight:800;color:#0f5132}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-h strong{color:#7ee2b8}'
    + '#sz-rank-card .rk-camp{font-size:10.5px;font-weight:700;color:#4a6572;background:#eef6f1;border-radius:99px;padding:3px 9px;max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-camp{color:#9fb5ab;background:#1b3229}'
    + '#sz-rank-card .rk-big{font-size:19px;font-weight:900;color:#0f5132;line-height:1.35;margin:0 0 4px}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-big{color:#8ef0c6}'
    + '#sz-rank-card .rk-big.rk-muted{font-size:15px;font-weight:800;color:#4a6572}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-big.rk-muted{color:#9fb5ab}'
    + '#sz-rank-card .rk-sub{font-size:11.5px;color:#4a6572;line-height:1.7;margin:0 0 6px}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-sub{color:#9fb5ab}'
    + '#sz-rank-card .rk-base{font-size:10.5px;color:#7a8c95;line-height:1.6;border-top:1px solid #e7f0ea;padding-top:7px}'
    + 'html[data-sz-theme="dark"] #sz-rank-card .rk-base{color:#7f9a8f;border-top-color:#1e3529}';

  function style() {
    var s = document.getElementById('sz-rank-css');
    if (!s) { s = document.createElement('style'); s.id = 'sz-rank-css'; }
    s.textContent = CSS;
    if (!s.parentNode) (document.head || document.documentElement).appendChild(s);
  }

  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(function () { try { render(); } catch (e) {} }, 120); }

  style();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('storage', soon);
  setInterval(soon, 4000);
})();
