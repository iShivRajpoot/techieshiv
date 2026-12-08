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
      var im = el('img'); im.src = 'profile-round.png'; im.alt = ''; im.width = 36; im.height = 36; im.decoding = 'async';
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
    var wrap = document.querySelector('.wrap') || document.body;
    var wm = el('div', 'st-wm'), a = el('a'); a.href = 'https://www.instagram.com/techie.shiv/'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', 'Techie Shiv on Instagram');
    var wi = el('img'); wi.src = 'profile-round.png'; wi.alt = ''; wi.width = 30; wi.height = 30; wi.loading = 'lazy';
    var tx = el('div'); tx.appendChild(el('small', null, 'Made by')); tx.appendChild(el('span', null, '@techie.shiv'));
    var ns = 'http://www.w3.org/2000/svg', sv = document.createElementNS(ns, 'svg'); sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('fill', 'none'); sv.setAttribute('stroke', 'currentColor'); sv.setAttribute('stroke-width', '2'); sv.setAttribute('stroke-linecap', 'round'); sv.setAttribute('stroke-linejoin', 'round');
    var rc = document.createElementNS(ns, 'rect'); [['x', 3], ['y', 3], ['width', 18], ['height', 18], ['rx', 5]].forEach(function (p) { rc.setAttribute(p[0], p[1]); });
    var ci = document.createElementNS(ns, 'circle'); [['cx', 12], ['cy', 12], ['r', 4]].forEach(function (p) { ci.setAttribute(p[0], p[1]); });
    var dt = document.createElementNS(ns, 'circle'); [['cx', 17.5], ['cy', 6.5], ['r', .6]].forEach(function (p) { dt.setAttribute(p[0], p[1]); });
    sv.appendChild(rc); sv.appendChild(ci); sv.appendChild(dt);
    a.appendChild(wi); a.appendChild(tx); a.appendChild(sv); wm.appendChild(a); wrap.appendChild(wm);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
