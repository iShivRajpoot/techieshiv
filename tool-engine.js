/* Renders any tool from tools-lib.js on tool.html?t=<id> */
(function () {
  'use strict';
  var L = window.ToolsLib, id = new URLSearchParams(location.search).get('t'), T = L.TOOLS[id];
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var app = document.getElementById('app');
  if (!T) { document.getElementById('tt').textContent = 'Tool not found'; document.getElementById('tl').textContent = 'This tool does not exist. Pick one from the list.'; var a = el('a', 'btn btn-p', 'See all tools'); a.href = 'index.html#/tools'; app.appendChild(a); return; }
  document.title = T.title + ' — Techie Shiv'; var h = document.getElementById('tt'); h.textContent = ''; h.appendChild(document.createTextNode(T.glyph + ' ')); h.appendChild(document.createTextNode(T.title));
  document.getElementById('tl').textContent = T.lead;
  var md = document.querySelector('meta[name="description"]'); if (md) md.content = T.desc + ' Free, runs in your browser.';

  function countUp(node, to, fmt) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) { node.textContent = fmt(to); return; }
    var t0 = performance.now(), D = 900; (function f(t) { var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 4); node.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  function copyBtn(getText) {
    var b = el('button', 'btn btn-g btn-block', 'Copy'); b.type = 'button';
    b.onclick = function () { var tx = getText(); var done = function () { b.textContent = 'Copied ✓'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(done, function () {}); else { var ta = el('textarea'); ta.value = tx; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} ta.remove(); } };
    return b;
  }
  function pop(node) { node.style.opacity = 0; node.style.transform = 'translateY(14px) scale(.98)'; requestAnimationFrame(function () { node.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.34,1.3,.64,1)'; node.style.opacity = 1; node.style.transform = 'none'; }); }

  function standard() {
    var form = el('section', 'glass card'), inputs = {};
    T.fields.forEach(function (f) {
      var lab = el('label', null, f.label); lab.htmlFor = 'f_' + f.id; form.appendChild(lab); var inp;
      if (f.type === 'textarea') { inp = el('textarea'); inp.rows = f.rows || 5; inp.style.cssText = 'width:100%;padding:12px;border-radius:12px;font:16px inherit;resize:vertical'; }
      else if (f.type === 'select') { inp = el('select'); f.opts.forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; inp.appendChild(op); }); }
      else { inp = el('input'); inp.type = f.type === 'number' ? 'text' : f.type; if (f.type === 'number') inp.inputMode = 'decimal'; }
      inp.id = 'f_' + f.id; if (f.ph) inp.placeholder = f.ph; if (f.value != null) inp.value = f.value; inputs[f.id] = inp; form.appendChild(inp);
    });
    var msg = el('div', 'msg'); msg.hidden = true; msg.setAttribute('role', 'alert'); form.appendChild(msg);
    var go = el('button', 'btn btn-p btn-block', 'Calculate'); go.type = 'button'; form.appendChild(go); app.appendChild(form);
    var out = el('section', 'glass card res'); out.hidden = true; app.appendChild(out);
    function run() {
      var v = {}; for (var k in inputs) v[k] = inputs[k].value; var r; try { r = T.run(v); } catch (e) { r = { error: 'Something went wrong. Check your input.' }; }
      if (r.error) { msg.textContent = r.error; msg.hidden = false; out.hidden = true; return; }
      msg.hidden = true; out.replaceChildren(); out.hidden = false;
      out.appendChild(el('div', 'rl', r.label || 'Result'));
      var shown = '';
      if (r.num != null) { var big = el('div', 'big'); out.appendChild(big); countUp(big, r.num, r.fmt || String); shown = r.fmt ? r.fmt(r.num) : String(r.num); }
      if (r.text != null) {
        var t = el('div', r.big ? 'big' : 'otext' + (r.mono ? ' mono' : ''), r.text); out.appendChild(t); shown = r.text;
        if (r.flicker && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { var n = 0, iv = setInterval(function () { t.textContent = r.flicker[Math.floor(Math.random() * r.flicker.length)]; if (++n > 18) { clearInterval(iv); t.textContent = r.text; } }, 70); }
      }
      if (r.rows && r.rows.length) { var tb = el('div', 'rows'); r.rows.forEach(function (x, i) { var row = el('div', 'rw'); row.appendChild(el('span', null, x[0])); row.appendChild(el('b', null, String(x[1]))); row.style.animationDelay = (.08 * i + .1) + 's'; tb.appendChild(row); }); out.appendChild(tb); }
      if (r.note) out.appendChild(el('p', 'rn', r.note));
      var copyText = (r.text != null ? r.text : (r.label + ': ' + shown + (r.rows ? '\n' + r.rows.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n') : '')));
      out.appendChild(copyBtn(function () { return copyText; })); if (r.download) { var db = el('button', 'btn btn-p btn-block', 'Download ' + r.download.name); db.type = 'button'; db.onclick = function () { var a = el('a'); a.href = URL.createObjectURL(new Blob([copyText], { type: r.download.mime })); a.download = r.download.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }; out.appendChild(db); } pop(out); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    go.onclick = run; form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') run(); });
  }

  var PASSAGES = ['Small steps taken every day add up to big results over time. Focus on one task, finish it well, and then move on to the next one with a clear mind.', 'The best way to learn something new is to try it yourself. Make mistakes, fix them, and write down what you learned so that you never forget it again.', 'A good plan today is better than a perfect plan tomorrow. Start with what you have, ask for help when you need it, and keep your goal in sight.', 'Technology is a tool that helps people do more. When you use it with care and curiosity, it can save time, spark ideas and open doors to new work.'];
  function typing() {
    var box = el('section', 'glass card'), pas = PASSAGES[Math.floor(Math.random() * PASSAGES.length)], stats = el('div', 'tstat'), pv = el('div', 'passage'), ta = el('textarea');
    ta.rows = 4; ta.placeholder = 'Start typing here. The timer starts with your first key.'; ta.style.cssText = 'width:100%;padding:12px;border-radius:12px;font:16px inherit;margin-top:10px'; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off'); ta.spellcheck = false;
    var sp = {}; [['time', '60', 'seconds'], ['wpm', '0', 'WPM'], ['acc', '100', '% accuracy']].forEach(function (x) { var d = el('div'); sp[x[0]] = el('b', null, x[1]); d.appendChild(sp[x[0]]); d.appendChild(el('span', null, x[2])); stats.appendChild(d); });
    pas.split('').forEach(function (ch) { pv.appendChild(el('span', null, ch)); }); box.appendChild(stats); box.appendChild(pv); box.appendChild(ta);
    var again = el('button', 'btn btn-g btn-block', 'Try again'); again.type = 'button'; again.onclick = function () { location.reload(); }; box.appendChild(again); app.appendChild(box);
    var res = el('section', 'glass card res'); res.hidden = true; app.appendChild(res);
    var start = 0, iv = null, done = false, spans = pv.children;
    function calc() { var typed = ta.value, ok = 0; for (var i = 0; i < typed.length; i++) { var s = spans[i]; if (!s) break; if (typed[i] === pas[i]) { ok++; s.className = 'ok'; } else s.className = 'no'; } for (var j = typed.length; j < spans.length; j++) spans[j].className = j === typed.length ? 'cur' : ''; var el_ = (Date.now() - start) / 60000 || 1e-9; return { wpm: Math.round(ok / 5 / el_), acc: typed.length ? Math.round(ok * 100 / typed.length) : 100, typed: typed.length }; }
    function finish() { if (done) return; done = true; clearInterval(iv); ta.disabled = true; var c = calc(); sp.time.textContent = '0'; res.replaceChildren(); res.hidden = false; res.appendChild(el('div', 'rl', 'Your typing speed')); var b = el('div', 'big'); res.appendChild(b); countUp(b, c.wpm, function (n) { return Math.round(n) + ' WPM'; }); res.appendChild(el('p', 'rn', 'Accuracy ' + c.acc + '%. ' + (c.wpm >= 40 ? 'That is a good speed.' : 'Practise a little every day and it will go up.'))); pop(res); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    ta.addEventListener('input', function () { if (done) return; if (!start) { start = Date.now(); iv = setInterval(function () { var left = Math.max(0, 60 - Math.floor((Date.now() - start) / 1000)); sp.time.textContent = left; var c = calc(); sp.wpm.textContent = c.wpm; sp.acc.textContent = c.acc; if (left <= 0) finish(); }, 250); } var c = calc(); sp.wpm.textContent = c.wpm; sp.acc.textContent = c.acc; if (ta.value.length >= pas.length) finish(); });
    calc();
  }

  function countdown() {
    var box = el('section', 'glass card'), name = el('input'), when = el('input'); name.type = 'text'; name.placeholder = 'Event name, e.g. Semester exam'; when.type = 'datetime-local';
    var l1 = el('label', null, 'Event name'), l2 = el('label', null, 'Date and time'); l1.htmlFor = 'cn'; l2.htmlFor = 'cd'; name.id = 'cn'; when.id = 'cd';
    var d = new Date(); d.setDate(d.getDate() + 30); d.setHours(9, 0, 0, 0); var pad = function (n) { return ('0' + n).slice(-2); }; when.value = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T09:00';
    var msg = el('div', 'msg'); msg.hidden = true; var go = el('button', 'btn btn-p btn-block', 'Start countdown'); go.type = 'button';
    [l1, name, l2, when, msg, go].forEach(function (x) { box.appendChild(x); }); app.appendChild(box);
    var res = el('section', 'glass card res'); res.hidden = true; app.appendChild(res); var iv = null;
    go.onclick = function () {
      var t = new Date(when.value).getTime(); if (isNaN(t) || t <= Date.now()) { msg.textContent = 'Pick a date and time in the future.'; msg.hidden = false; res.hidden = true; return; } msg.hidden = true; clearInterval(iv);
      res.replaceChildren(); res.hidden = false; res.appendChild(el('div', 'rl', (name.value.trim() || 'Your event') + ' in'));
      var row = el('div', 'cdrow'), nodes = {}; [['d', 'days'], ['h', 'hours'], ['m', 'minutes'], ['s', 'seconds']].forEach(function (u) { var c = el('div', 'cdc'); nodes[u[0]] = el('b', null, '00'); c.appendChild(nodes[u[0]]); c.appendChild(el('span', null, u[1])); row.appendChild(c); }); res.appendChild(row);
      var bar = el('div', 'bar'), fill = el('i'); bar.appendChild(fill); res.appendChild(bar); var t0 = Date.now(); var note = el('p', 'rn'); res.appendChild(note);
      function tick() { var ms = t - Date.now(); if (ms <= 0) { clearInterval(iv); ['d', 'h', 'm', 's'].forEach(function (k) { nodes[k].textContent = '00'; }); note.textContent = 'The time has come. All the best!'; fill.style.width = '100%'; return; } var s = Math.floor(ms / 1000); nodes.d.textContent = pad(Math.floor(s / 86400)); nodes.h.textContent = pad(Math.floor(s % 86400 / 3600)); nodes.m.textContent = pad(Math.floor(s % 3600 / 60)); nodes.s.textContent = pad(s % 60); fill.style.width = Math.min(100, (Date.now() - t0) * 100 / (t - t0)) + '%'; note.textContent = Math.ceil(ms / 864e5) + ' day' + (Math.ceil(ms / 864e5) > 1 ? 's' : '') + ' to prepare. Make each one count.'; }
      tick(); iv = setInterval(tick, 1000); pop(res);
    };
  }
  if (T.ui && window.ToolsUI && ToolsUI[id]) { var pv = document.querySelector('.priv'); ToolsUI[id](app); } else if (id === 'typing') typing(); else if (id === 'countdown') countdown(); else standard();

  /* more tools */
  var more = document.getElementById('more'), ml = document.getElementById('moreList'), others = L.ORDER.filter(function (k) { return k !== id; }).sort(function () { return Math.random() - .5; }).slice(0, 5);
  others.forEach(function (k) { var a = el('a', 'chip', L.TOOLS[k].glyph + ' ' + L.TOOLS[k].title); a.href = 'tool.html?t=' + k; a.style.textDecoration = 'none'; ml.appendChild(a); }); more.hidden = false;
})();
