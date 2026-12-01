/* Daily Updates: behaviour of a post page (gallery, languages, share, comments, theme). */
(function () {
  'use strict';
  var L = window.UpdatesLib, doc = document, $ = function (s, r) { return (r || doc).querySelector(s); };
  var data;
  try { data = JSON.parse($('#post-data').textContent); } catch (e) { return; }
  var root = doc.documentElement, lang = 'en';

  /* ---------- theme ---------- */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    var f = $('iframe.giscus-frame');
    if (f && f.contentWindow) f.contentWindow.postMessage({ giscus: { setConfig: { theme: giscusTheme() } } }, 'https://giscus.app');
  }
  function giscusTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'transparent_dark'; }
  $('#theme').addEventListener('click', function () { setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light'); });

  /* ---------- per-post colour theme ---------- */
  function applyAccent(a) {
    if (!a) return;
    root.style.setProperty('--acc', a.acc); root.style.setProperty('--acc2', a.acc2);
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', 'hsl(' + (a.h || 265) + ' 45% 8%)');
  }
  var first = $('.slide .fg');
  var manual = L.accentFromHex(data.accent);
  if (manual) applyAccent(manual);
  else if (first) {
    var run = function () { applyAccent(L.accentFromImage(first)); };
    if (first.complete && first.naturalWidth) run(); else first.addEventListener('load', run, { once: true });
  }

  /* ---------- gallery ---------- */
  var slides = $('#slides'), n = slides ? slides.children.length : 0, cur = 0;
  var dots = $('#gdots'), count = $('#gcount'), prev = $('#gprev'), next = $('#gnext');
  function mark(i) {
    cur = i;
    if (count) count.textContent = (i + 1) + ' / ' + n;
    if (dots) Array.prototype.forEach.call(dots.children, function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === n - 1;
  }
  function goTo(i) { i = Math.max(0, Math.min(n - 1, i)); slides.scrollTo({ left: i * slides.clientWidth, behavior: 'smooth' }); }
  if (n > 1) {
    mark(0);
    var t;
    slides.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { mark(Math.round(slides.scrollLeft / slides.clientWidth)); }, 60); }, { passive: true });
    prev.addEventListener('click', function () { goTo(cur - 1); });
    next.addEventListener('click', function () { goTo(cur + 1); });
    Array.prototype.forEach.call(dots.children, function (d, k) { d.addEventListener('click', function () { goTo(k); }); });
    slides.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { goTo(cur + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { goTo(cur - 1); e.preventDefault(); } });
  }
  /* full-size view */
  var lb = $('#lb'), lbimg = $('#lbimg');
  function closeLb() { lb.hidden = true; lbimg.removeAttribute('src'); }
  slides.addEventListener('click', function (e) {
    var im = e.target.closest && e.target.closest('.slide') && e.target.closest('.slide').querySelector('.fg');
    if (!im) return; lbimg.src = im.currentSrc || im.src; lbimg.alt = im.alt; lb.hidden = false;
  });
  lb.addEventListener('click', closeLb);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- languages ---------- */
  var bar = $('#langs');
  function mkBtn(code) {
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'lang'; b.textContent = L.LANGS[code].native;
    b.setAttribute('data-l', code); b.setAttribute('aria-pressed', code === lang ? 'true' : 'false'); b.setAttribute('lang', code);
    b.addEventListener('click', function () { setLang(code, true); });
    return b;
  }
  function buildBar() {
    bar.replaceChildren();
    if (data.langs.length > 1) data.langs.forEach(function (c) { bar.appendChild(mkBtn(c)); });
    var others = Object.keys(L.LANGS).filter(function (c) { return data.langs.indexOf(c) < 0; });
    if (others.length) {
      var d = doc.createElement('details'); d.className = 'moreL';
      var s = doc.createElement('summary'); s.className = 'lang'; s.textContent = 'More languages ▾'; d.appendChild(s);
      var box = doc.createElement('div');
      var sm = doc.createElement('small'); sm.textContent = 'Machine translated by Google'; box.appendChild(sm);
      others.forEach(function (c) {
        var a = doc.createElement('a'); a.textContent = L.LANGS[c].native + ' · ' + L.LANGS[c].name; a.setAttribute('lang', c);
        a.href = 'https://translate.google.com/translate?sl=en&tl=' + encodeURIComponent(c) + '&u=' + encodeURIComponent(data.url);
        a.target = '_blank'; a.rel = 'noopener'; box.appendChild(a);
      });
      d.appendChild(box); bar.appendChild(d);
      doc.addEventListener('click', function (e) { if (!d.contains(e.target)) d.removeAttribute('open'); });
    }
  }
  var fontLoaded = {};
  function loadFont(c) {
    var f = L.LANGS[c] && L.LANGS[c].font; if (!f || fontLoaded[f]) return; fontLoaded[f] = 1;
    var l = doc.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':wght@400;600;800&display=swap';
    doc.head.appendChild(l);
  }
  function setLang(code, user) {
    if (data.langs.indexOf(code) < 0) code = 'en';
    lang = code;
    var t = L.pickText({ title: data.title, summary: data.summary, body: data.body, alt: data.alt, translations: data.translations }, code);
    loadFont(code);
    var info = L.LANGS[code], post = $('#post');
    post.style.fontFamily = info.font ? "'" + info.font + "',var(--font)" : '';
    root.setAttribute('lang', code); root.setAttribute('dir', info.rtl ? 'rtl' : 'ltr');
    $('#title').textContent = t.title; $('#lede').textContent = t.summary; $('#lede').hidden = !t.summary;
    $('#body').replaceChildren(L.blocksToDOM(doc, t.body));
    Array.prototype.forEach.call(doc.querySelectorAll('.slide .fg'), function (im, i) { im.alt = t.alt + (n > 1 ? ' (' + (i + 1) + '/' + n + ')' : ''); });
    doc.title = t.title + ' | Techie Shiv';
    Array.prototype.forEach.call(bar.querySelectorAll('.lang[data-l]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === code ? 'true' : 'false'); });
    try { if (user) localStorage.setItem('ulang', code); } catch (e) {}
    try { var u = new URL(location.href); if (code === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', code); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    shareLinks();
  }

  /* ---------- share ---------- */
  function shareUrl() { return data.url + (lang !== 'en' ? '?lang=' + lang : ''); }
  function shareText() { return L.pickText({ title: data.title, summary: data.summary, body: data.body, translations: data.translations }, lang).title; }
  function shareLinks() { $('#wa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText() + '\n' + shareUrl()); }
  $('#share').addEventListener('click', function () {
    if (navigator.share) navigator.share({ title: shareText(), text: shareText(), url: shareUrl() }).catch(function () {});
    else $('#wa').click();
  });
  $('#copy').addEventListener('click', function () {
    var b = this, done = function () { b.textContent = 'Link copied'; setTimeout(function () { b.textContent = 'Copy link'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl()).then(done, done); else {
      var ta = doc.createElement('textarea'); ta.value = shareUrl(); doc.body.appendChild(ta); ta.select(); try { doc.execCommand('copy'); } catch (e) {} ta.remove(); done();
    }
  });

  /* ---------- comments (giscus, loads when scrolled near) ---------- */
  function loadComments() {
    var box = $('#cbox'), c = data.comments;
    if (!c || !c.repoId || !c.categoryId) {
      var f = doc.createElement('div'); f.className = 'cfall';
      f.appendChild(doc.createTextNode('Comments on this page open soon. Until then, tell me what you think on Instagram.'));
      f.appendChild(doc.createElement('br'));
      var a = doc.createElement('a'); a.className = 'btn btn-g'; a.href = data.ig; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Comment on Instagram';
      f.appendChild(a); box.appendChild(f); return;
    }
    var s = doc.createElement('script'); s.src = 'https://giscus.app/client.js'; s.async = true; s.crossOrigin = 'anonymous';
    var at = { 'data-repo': c.repo, 'data-repo-id': c.repoId, 'data-category': c.category, 'data-category-id': c.categoryId, 'data-mapping': 'pathname', 'data-strict': '0',
      'data-reactions-enabled': '1', 'data-emit-metadata': '0', 'data-input-position': 'top', 'data-theme': giscusTheme(), 'data-lang': 'en', 'data-loading': 'lazy' };
    Object.keys(at).forEach(function (k) { s.setAttribute(k, at[k]); });
    box.appendChild(s);
  }
  var cs = $('#comments');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); loadComments(); } }, { rootMargin: '500px' });
    io.observe(cs);
  } else loadComments();

  /* ---------- start ---------- */
  buildBar();
  var want = 'en';
  try { want = new URL(location.href).searchParams.get('lang') || localStorage.getItem('ulang') || 'en'; } catch (e) {}
  setLang(data.langs.indexOf(want) >= 0 ? want : 'en', false);
})();
