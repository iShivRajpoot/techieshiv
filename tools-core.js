/* Shared helpers and registry for the tool pages */
(function () {
  'use strict';
  var TOOLS = {}, ORDER = [];
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function reg(id, title, lead, build, opt) { TOOLS[id] = { title: title, lead: lead, build: build, opt: opt || {} }; ORDER.push(id); }
  function card(p, h) { var c = el('section', 'card'); if (h) c.appendChild(el('h2', null, h)); p.appendChild(c); return c; }
  function lab(p, t) { var l = el('label', null, t); p.appendChild(l); return l; }
  function input(p, t, o) { o = o || {}; if (t) lab(p, t); var i = el(o.area ? 'textarea' : 'input'); if (o.area) i.rows = o.rows || 5; else i.type = o.type || 'text'; if (o.ph) i.placeholder = o.ph; if (o.value != null) i.value = o.value; if (o.min != null) { i.min = o.min; i.max = o.max; i.step = o.step || 1; } if (o.accept) i.accept = o.accept; if (o.inputMode) i.inputMode = o.inputMode; p.appendChild(i); return i; }
  function select(p, t, opts) { if (t) lab(p, t); var s = el('select'); opts.forEach(function (o) { var x = el('option', null, o[1]); x.value = o[0]; s.appendChild(x); }); p.appendChild(s); return s; }
  function btn(p, t, fn, ghost) { var b = el('button', 'btn ' + (ghost ? 'btn-g' : 'btn-p') + ' btn-block', t); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); p.appendChild(b); return b; }
  function btns(p) { var d = el('div', 'btns'); p.appendChild(d); return d; }
  function bt(d, t, fn, ghost) { var b = el('button', 'btn ' + (ghost ? 'btn-g' : 'btn-p'), t); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); d.appendChild(b); return b; }
  function msg(p) { var m = el('div', 'msg'); m.hidden = true; m.setAttribute('role', 'alert'); p.appendChild(m); return function (t) { m.textContent = t || ''; m.hidden = !t; }; }
  function tabs(p, items, on) { var bar = el('div', 'tabs'); bar.setAttribute('role', 'tablist'); var panes = {}, btnsT = {}; items.forEach(function (it, i) { var b = el('button', 'tab', it[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0 ? 'true' : 'false'); bar.appendChild(b); btnsT[it[0]] = b; var pn = el('div'); pn.hidden = i !== 0; panes[it[0]] = pn; b.addEventListener('click', function () { items.forEach(function (x) { panes[x[0]].hidden = x[0] !== it[0]; btnsT[x[0]].setAttribute('aria-selected', x[0] === it[0] ? 'true' : 'false'); }); if (on) on(it[0]); }); }); p.appendChild(bar); items.forEach(function (it) { p.appendChild(panes[it[0]]); }); return panes; }
  var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
  function drop(p, o) { /* o: {accept, multiple, title, hint, onFiles} */
    var d = el('label', 'drop'); d.style.margin = '0'; d.innerHTML = UP; d.appendChild(el('b', null, o.title || 'Choose files')); d.appendChild(el('span', null, o.hint || 'Tap here or drop files'));
    var f = el('input'); f.type = 'file'; f.accept = o.accept || '*/*'; f.multiple = !!o.multiple; f.hidden = true; d.appendChild(f);
    function take(list) { var a = Array.from(list || []); if (a.length) o.onFiles(a); f.value = ''; }
    f.addEventListener('change', function () { take(f.files); });
    ['dragenter', 'dragover'].forEach(function (e) { d.addEventListener(e, function (ev) { ev.preventDefault(); d.classList.add('on'); }); });
    ['dragleave', 'drop'].forEach(function (e) { d.addEventListener(e, function (ev) { ev.preventDefault(); d.classList.remove('on'); }); });
    d.addEventListener('drop', function (ev) { take(ev.dataTransfer && ev.dataTransfer.files); });
    p.appendChild(d); return d;
  }
  function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function save(name, blob) { var a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function loadImg(file) { return new Promise(function (ok, no) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { im._url = u; ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('"' + file.name + '" is not an image this browser can open.')); }; im.src = u; }); }
  function toBlob(cv, type, q) { return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, type, q); }); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var scripts = {};
  function loadScript(src) { return scripts[src] || (scripts[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete scripts[src]; no(new Error('Could not load a required file. Check your internet and try again.')); }; document.head.appendChild(s); })); }
  function readBuf(f) { return f.arrayBuffer(); }
  /* tiny ZIP (store only) */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return function (u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = t[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
  function zip(files) { /* files: [{name, data:Uint8Array}] */
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    files.forEach(function (f) { var nm = enc.encode(f.name), crc = CRC(f.data), h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true); parts.push(new Uint8Array(h.buffer), nm, f.data);
      var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true); cd.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + f.data.length; });
    var cds = 0; cd.forEach(function (x) { cds += x.length; }); var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cds, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  }
  function u8(buf) { return new Uint8Array(buf); }
  function stem(n) { return String(n).replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim() || 'file'; }
  window.TL = { TOOLS: TOOLS, ORDER: ORDER, el: el, reg: reg, card: card, lab: lab, input: input, select: select, btn: btn, btns: btns, bt: bt, msg: msg, tabs: tabs, drop: drop, kb: kb, save: save, loadImg: loadImg, toBlob: toBlob, canvas: canvas, loadScript: loadScript, readBuf: readBuf, zip: zip, u8: u8, stem: stem };
})();
