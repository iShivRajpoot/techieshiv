/* Shared header, background and watermark for every tool page */
(function () {
  'use strict';
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  root.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function init() {
    var bg = el('div', 'st-bg'); bg.setAttribute('aria-hidden', 'true');
    ['a', 'b', 'c', 'd'].forEach(function (k) { bg.appendChild(el('i', k)); });
    document.body.insertBefore(bg, document.body.firstChild);
    var top = document.querySelector('.top');
    if (top) {
      top.className = 'top st-top'; top.replaceChildren();
      var logo = el('a', 'st-logo'); logo.href = 'index.html'; logo.setAttribute('aria-label', 'Techie Shiv, home');
      var im = el('img'); im.src = 'profile.png'; im.alt = ''; im.width = 36; im.height = 36; im.decoding = 'async';
      logo.appendChild(im); logo.appendChild(document.createTextNode('TECHIE ')); logo.appendChild(el('b', null, 'SHIV'));
      var r = el('div', 'st-r');
      var back = el('a', 'st-chip', '← AI Tools'); back.href = 'index.html#/tools';
      var th = el('button', 'st-th', root.getAttribute('data-theme') === 'light' ? '☾' : '☀'); th.type = 'button'; th.setAttribute('aria-label', 'Switch light and dark theme');
      th.addEventListener('click', function () {
        var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n);
        th.textContent = n === 'light' ? '☾' : '☀'; try { localStorage.setItem('theme', n); } catch (e) {}
      });
      r.appendChild(back); r.appendChild(th); top.appendChild(logo); top.appendChild(r);
    }
    /* footer, same as the home page */
    var ns = 'http://www.w3.org/2000/svg';
    function ico(d) { var sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('fill', 'none'); sv.setAttribute('stroke', 'currentColor'); sv.setAttribute('stroke-width', '2'); sv.setAttribute('stroke-linecap', 'round'); sv.setAttribute('stroke-linejoin', 'round'); d.forEach(function (x) { var p = document.createElementNS(ns, 'path'); p.setAttribute('d', x); sv.appendChild(p); }); return sv; }
    function link(t, h, ext) { var a = el('a', null, t); a.href = h; if (ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; }
    var old = document.querySelector('footer'); if (old) old.classList.add('st-note');
    var wrap = document.querySelector('.wrap') || document.body, ft = el('footer', 'st-foot'), card = el('div', 'st-fc');
    var brand = el('div', 'st-fb'), nm = el('a', 'st-fn'); nm.href = 'index.html'; nm.appendChild(document.createTextNode('TECHIE ')); nm.appendChild(el('span', null, 'SHIV'));
    var fp = el('p', null, 'Shiv Kumar Singh is a tech and AI content creator from Noida, Uttar Pradesh. Simple tech tips for a smarter you.');
    var so = el('div', 'st-so'); [['Instagram', 'https://www.instagram.com/techie.shiv/', ['M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M17.5 6.5h.01']], ['YouTube', 'https://www.youtube.com/@techie.shiv.', ['M2.5 8a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3z', 'M10 9l5 3-5 3z']], ['Telegram', 'https://t.me/techie_shiv', ['M21 4L3 11l6 2.5L11 20l3-4.5L19 19z', 'M9 13.5l10-8']]].forEach(function (x) { var a = el('a'); a.href = x[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', x[0]); a.appendChild(ico(x[2])); so.appendChild(a); });
    brand.appendChild(nm); brand.appendChild(fp); brand.appendChild(so);
    var c1 = el('div', 'st-fcol'); c1.appendChild(el('h4', null, 'Explore')); [['Home', 'index.html#/home'], ['About me', 'index.html#/about'], ['AI Tools', 'index.html#/tools'], ['Store', 'index.html#/store']].forEach(function (x) { c1.appendChild(link(x[0], x[1])); });
    var c2 = el('div', 'st-fcol'); c2.appendChild(el('h4', null, 'Work together')); c2.appendChild(link('Services', 'index.html#/services')); c2.appendChild(link('Brand collaborations', 'index.html#/contact')); c2.appendChild(link('Email me', 'mailto:contact.shivrajpoot@gmail.com'));
    var gr = el('div', 'st-fg'); gr.appendChild(brand); gr.appendChild(c1); gr.appendChild(c2);
    var bar = el('div', 'st-fbar'); bar.appendChild(el('span', null, '© 2026 Shiv Kumar Singh (Techie Shiv). All rights reserved.')); bar.appendChild(link('@techie.shiv', 'https://www.instagram.com/techie.shiv/', true));
    card.appendChild(gr); card.appendChild(bar); ft.appendChild(card); wrap.appendChild(ft);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
