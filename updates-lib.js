/* Shared helpers for Daily Updates. Used by the build script (Node) and by the pages (browser).
   Nothing here needs editing when you add a post. */
(function (root, factory) {
  var lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  else root.UpdatesLib = lib;
})(typeof self !== 'undefined' ? self : this, function () {

  var LANGS = {
    en: { name: 'English', native: 'English', font: '' },
    hi: { name: 'Hindi', native: 'हिन्दी', font: 'Noto Sans Devanagari' },
    mr: { name: 'Marathi', native: 'मराठी', font: 'Noto Sans Devanagari' },
    bn: { name: 'Bengali', native: 'বাংলা', font: 'Noto Sans Bengali' },
    ta: { name: 'Tamil', native: 'தமிழ்', font: 'Noto Sans Tamil' },
    te: { name: 'Telugu', native: 'తెలుగు', font: 'Noto Sans Telugu' },
    gu: { name: 'Gujarati', native: 'ગુજરાતી', font: 'Noto Sans Gujarati' },
    kn: { name: 'Kannada', native: 'ಕನ್ನಡ', font: 'Noto Sans Kannada' },
    ml: { name: 'Malayalam', native: 'മലയാളം', font: 'Noto Sans Malayalam' },
    pa: { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', font: 'Noto Sans Gurmukhi' },
    or: { name: 'Odia', native: 'ଓଡ଼ିଆ', font: 'Noto Sans Oriya' },
    ur: { name: 'Urdu', native: 'اردو', font: 'Noto Nastaliq Urdu', rtl: true }
  };

  var SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  /* only http(s) links, and relative paths without a scheme */
  function safeUrl(u) {
    u = String(u == null ? '' : u).trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.indexOf('//') === 0) return '';
    return u;
  }

  /* inline text: **bold** and [label](https://link). Returns tokens, never HTML. */
  function parseInline(text) {
    var out = [], s = String(text == null ? '' : text), re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g, last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ t: 'text', text: s.slice(last, m.index) });
      if (m[1] != null) out.push({ t: 'b', text: m[1] });
      else {
        var href = safeUrl(m[3]);
        out.push(href && /^https?:\/\//i.test(href) ? { t: 'a', text: m[2], href: href } : { t: 'text', text: m[2] });
      }
      last = re.lastIndex;
    }
    if (last < s.length) out.push({ t: 'text', text: s.slice(last) });
    return out;
  }

  /* block list -> [{type:'h'|'p'|'ul', text|items}] . "## x" heading, "- x" bullets (consecutive), anything else paragraph */
  function parseBlocks(blocks) {
    var out = [];
    (Array.isArray(blocks) ? blocks : String(blocks || '').split(/\n{2,}/)).forEach(function (b) {
      b = String(b == null ? '' : b).trim();
      if (!b) return;
      if (/^##\s+/.test(b)) { out.push({ type: 'h', text: b.replace(/^##\s+/, '') }); return; }
      if (/^[-•]\s+/.test(b)) {
        var item = b.replace(/^[-•]\s+/, '');
        var prev = out[out.length - 1];
        if (prev && prev.type === 'ul') prev.items.push(item); else out.push({ type: 'ul', items: [item] });
        return;
      }
      out.push({ type: 'p', text: b });
    });
    return out;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function inlineHTML(text) {
    return parseInline(text).map(function (t) {
      if (t.t === 'b') return '<strong>' + escapeHtml(t.text) + '</strong>';
      if (t.t === 'a') return '<a href="' + escapeHtml(t.href) + '" target="_blank" rel="noopener nofollow">' + escapeHtml(t.text) + '</a>';
      return escapeHtml(t.text);
    }).join('');
  }

  function blocksToHTML(blocks) {
    return parseBlocks(blocks).map(function (b) {
      if (b.type === 'h') return '<h2>' + inlineHTML(b.text) + '</h2>';
      if (b.type === 'ul') return '<ul>' + b.items.map(function (i) { return '<li>' + inlineHTML(i) + '</li>'; }).join('') + '</ul>';
      return '<p>' + inlineHTML(b.text) + '</p>';
    }).join('\n');
  }

  function inlineDOM(doc, parent, text) {
    parseInline(text).forEach(function (t) {
      var n;
      if (t.t === 'b') { n = doc.createElement('strong'); n.textContent = t.text; }
      else if (t.t === 'a') { n = doc.createElement('a'); n.textContent = t.text; n.href = t.href; n.target = '_blank'; n.rel = 'noopener nofollow'; }
      else n = doc.createTextNode(t.text);
      parent.appendChild(n);
    });
  }

  function blocksToDOM(doc, blocks) {
    var frag = doc.createDocumentFragment();
    parseBlocks(blocks).forEach(function (b) {
      var el;
      if (b.type === 'h') { el = doc.createElement('h2'); inlineDOM(doc, el, b.text); }
      else if (b.type === 'ul') {
        el = doc.createElement('ul');
        b.items.forEach(function (i) { var li = doc.createElement('li'); inlineDOM(doc, li, i); el.appendChild(li); });
      } else { el = doc.createElement('p'); inlineDOM(doc, el, b.text); }
      frag.appendChild(el);
    });
    return frag;
  }

  function plainText(blocks) {
    return parseBlocks(blocks).map(function (b) {
      return b.type === 'ul' ? b.items.join(' ') : b.text;
    }).join(' ').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  }

  function readMinutes(blocks) {
    var words = plainText(blocks).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  /* text for a language, falling back to English field by field */
  function pickText(post, lang) {
    var tr = (post.translations && lang && lang !== 'en' && post.translations[lang]) || {};
    return {
      title: tr.title || post.title,
      summary: tr.summary || post.summary || '',
      body: (tr.body && tr.body.length) ? tr.body : (post.body || []),
      alt: tr.alt || post.alt || post.title
    };
  }

  function availableLangs(post) {
    var l = ['en'];
    Object.keys(post.translations || {}).forEach(function (k) { if (LANGS[k] && k !== 'en') l.push(k); });
    return l;
  }

  function formatDate(iso, locale) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    try { return d.toLocaleDateString(locale || 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; }
  }

  /* browser only: pick a dominant colour from a loaded image, so each post gets its own theme.
     Returns {acc, acc2, h} as CSS colours, or null (e.g. if the image is blocked). */
  function accentFromImage(img) {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 40;
      var x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, 0, 0, 40, 40);
      var d = x.getImageData(0, 0, 40, 40).data, bins = [], i, k;
      for (k = 0; k < 36; k++) bins.push({ w: 0, s: 0 });
      for (i = 0; i < d.length; i += 4) {
        var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, l = (mx + mn) / 2;
        if (df < 0.12 || l < 0.12 || l > 0.92) continue;
        var s = df / (1 - Math.abs(2 * l - 1));
        var h = mx === r ? ((g - b) / df) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4;
        h = (h * 60 + 360) % 360;
        var wgt = s * (1 - Math.abs(2 * l - 1) * 0.6);
        var bn = bins[Math.floor(h / 10) % 36]; bn.w += wgt; bn.s += wgt * h;
      }
      var best = 0; for (k = 1; k < 36; k++) if (bins[k].w > bins[best].w) best = k;
      if (bins[best].w < 3) return null;
      var hue = Math.round(bins[best].s / bins[best].w);
      return { h: hue, acc: 'hsl(' + hue + ' 80% 62%)', acc2: 'hsl(' + ((hue + 42) % 360) + ' 85% 58%)' };
    } catch (e) { return null; }
  }

  function accentFromHex(hex) {
    hex = String(hex || '').trim();
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;
    var r = parseInt(hex.substr(1, 2), 16) / 255, g = parseInt(hex.substr(3, 2), 16) / 255, b = parseInt(hex.substr(5, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, h = 0;
    if (df) h = mx === r ? ((g - b) / df) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4;
    h = Math.round((h * 60 + 360) % 360);
    return { h: h, acc: hex, acc2: 'hsl(' + ((h + 42) % 360) + ' 85% 58%)' };
  }

  return {
    accentFromImage: accentFromImage, accentFromHex: accentFromHex,
    LANGS: LANGS, SLUG_RE: SLUG_RE, safeUrl: safeUrl, parseInline: parseInline, parseBlocks: parseBlocks,
    escapeHtml: escapeHtml, blocksToHTML: blocksToHTML, blocksToDOM: blocksToDOM, plainText: plainText,
    readMinutes: readMinutes, pickText: pickText, availableLangs: availableLangs, formatDate: formatDate
  };
});
