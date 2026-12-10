(function () {
  'use strict';
  var TL = window.TL, id = new URLSearchParams(location.search).get('t'), T = TL.TOOLS[id], app = document.getElementById('app');
  if (!T) { document.getElementById('tt').textContent = 'Tool not found'; document.getElementById('tl').textContent = 'This tool does not exist.'; document.getElementById('tp').hidden = true; var a = TL.el('a', 'btn btn-p', 'See all tools'); a.href = 'index.html#/tools'; app.appendChild(a); return; }
  document.title = T.title + ' — Techie Shiv'; document.getElementById('tt').textContent = T.title; document.getElementById('tl').textContent = T.lead;
  if (T.opt.priv) document.getElementById('tp').textContent = T.opt.priv;
  try { T.build(app); } catch (e) { var m = TL.el('div', 'msg', 'Something went wrong loading this tool. Please refresh.'); app.appendChild(m); if (window.console) console.error(e); }
  var ml = document.getElementById('moreList'); TL.ORDER.filter(function (k) { return k !== id; }).forEach(function (k) { var a = TL.el('a', 'chip', TL.TOOLS[k].title); a.href = 'tool.html?t=' + k; ml.appendChild(a); }); document.getElementById('more').hidden = false;
})();
