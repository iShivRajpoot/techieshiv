/* Techie Shiv tool library. Every tool here runs fully in the browser. */
(function (root, factory) { var L = factory(); if (typeof module === 'object' && module.exports) module.exports = L; else root.ToolsLib = L; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var inr = function (n, d) { return Number(n).toLocaleString('en-IN', { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 0 : d }); };
  var rs = function (n) { return '₹' + inr(Math.round(n)); };
  var num = function (v) { var x = parseFloat(String(v).replace(/,/g, '')); return isNaN(x) ? NaN : x; };
  var bad = function (m) { return { error: m }; };
  var STOP = 'a an the and or but if of to in on at by for with from as is are was were be been it its this that these those i you he she we they them his her our your their not no so than then there here have has had do does did will would can could should may might also into about over after before more most very just up out'.split(' ');

  function words(t) { return (t.toLowerCase().match(/[a-zऀ-ॿ0-9']+/g) || []); }
  function sentences(t) { return (t.replace(/\s+/g, ' ').match(/[^.!?।]+[.!?।]+(?=\s|$)|[^.!?।]+$/g) || []).map(function (s) { return s.trim(); }).filter(Boolean); }

  var UNITS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function below100(n) { return n < 20 ? UNITS[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + UNITS[n % 10] : ''); }
  function below1000(n) { var h = Math.floor(n / 100), r = n % 100, s = ''; if (h) s += UNITS[h] + ' Hundred'; if (r) s += (s ? ' ' : '') + below100(r); return s; }
  function indianWords(n) {
    if (n === 0) return 'Zero';
    var parts = [], cr = Math.floor(n / 1e7), lk = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1e3), rest = n % 1000;
    if (cr) parts.push(below1000(cr) + ' Crore'); if (lk) parts.push(below100(lk) + ' Lakh'); if (th) parts.push(below100(th) + ' Thousand'); if (rest) parts.push(below1000(rest));
    return parts.join(' ');
  }
  function titleCase(s) { return s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }

  var TOOLS = {
    emi: { title: 'EMI Calculator', lead: 'Find your monthly loan EMI, total interest and total payment.', glyph: '🏦', category: 'Money', desc: 'Monthly EMI, total interest and total payment for any loan.',
      fields: [{ id: 'p', label: 'Loan amount (₹)', type: 'number', ph: '500000' }, { id: 'r', label: 'Interest rate (% per year)', type: 'number', ph: '9.5', step: '0.01' }, { id: 't', label: 'Tenure', type: 'number', ph: '5' }, { id: 'u', label: 'Tenure in', type: 'select', opts: [['y', 'Years'], ['m', 'Months']] }],
      run: function (v) {
        var P = num(v.p), R = num(v.r), T = num(v.t); if (!(P > 0) || !(R >= 0) || !(T > 0)) return bad('Enter a loan amount, interest rate and tenure.');
        var n = Math.round(v.u === 'm' ? T : T * 12), i = R / 1200, emi = i === 0 ? P / n : P * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1), tot = emi * n;
        return { label: 'Your monthly EMI', num: emi, fmt: rs, rows: [['Total interest', rs(tot - P)], ['Total payment', rs(tot)], ['Number of EMIs', n], ['Interest is', Math.round((tot - P) * 100 / tot) + '% of what you pay']], note: 'Banks may add processing fees. Check your loan sanction letter for the final EMI.' };
      } },
    sip: { title: 'SIP Calculator', lead: 'See how a monthly investment could grow over time.', glyph: '📈', category: 'Money', desc: 'Estimate the future value of a monthly SIP.',
      fields: [{ id: 'm', label: 'Monthly investment (₹)', type: 'number', ph: '5000' }, { id: 'r', label: 'Expected return (% per year)', type: 'number', ph: '12', step: '0.1' }, { id: 'y', label: 'Years', type: 'number', ph: '10' }],
      run: function (v) {
        var M = num(v.m), R = num(v.r), Y = num(v.y); if (!(M > 0) || !(R >= 0) || !(Y > 0)) return bad('Enter the monthly amount, expected return and years.');
        var n = Math.round(Y * 12), i = R / 1200, fv = i === 0 ? M * n : M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i), inv = M * n;
        return { label: 'Estimated value after ' + Y + ' years', num: fv, fmt: rs, rows: [['Total invested', rs(inv)], ['Estimated gain', rs(fv - inv)]], note: 'Market returns are not guaranteed. This is only an estimate using a fixed yearly return.' };
      } },
    fd: { title: 'FD & Compound Interest', lead: 'Find the maturity amount of a fixed deposit or any compound interest.', glyph: '💰', category: 'Money', desc: 'Maturity value of an FD with yearly, half-yearly or quarterly compounding.',
      fields: [{ id: 'p', label: 'Amount (₹)', type: 'number', ph: '100000' }, { id: 'r', label: 'Interest rate (% per year)', type: 'number', ph: '7', step: '0.01' }, { id: 'y', label: 'Years', type: 'number', ph: '3', step: '0.1' }, { id: 'c', label: 'Compounding', type: 'select', opts: [['4', 'Quarterly'], ['2', 'Half-yearly'], ['1', 'Yearly'], ['12', 'Monthly']] }],
      run: function (v) {
        var P = num(v.p), R = num(v.r), Y = num(v.y), n = +v.c; if (!(P > 0) || !(R >= 0) || !(Y > 0)) return bad('Enter the amount, interest rate and years.');
        var A = P * Math.pow(1 + R / 100 / n, n * Y); return { label: 'Maturity amount', num: A, fmt: rs, rows: [['You put in', rs(P)], ['Interest earned', rs(A - P)]], note: 'Tax on interest is not included.' };
      } },
    gst: { title: 'GST Calculator', lead: 'Add GST to a price or take it out of a price that already includes GST.', glyph: '🧾', category: 'Money', desc: 'Add or remove GST and see the CGST and SGST split.',
      fields: [{ id: 'a', label: 'Amount (₹)', type: 'number', ph: '1000' }, { id: 'r', label: 'GST rate (%)', type: 'number', ph: '18', value: '18', step: '0.01' }, { id: 'm', label: 'What do you want?', type: 'select', opts: [['add', 'Add GST to this amount'], ['rem', 'This amount already includes GST']] }],
      run: function (v) {
        var A = num(v.a), R = num(v.r); if (!(A > 0) || !(R >= 0)) return bad('Enter the amount and the GST rate of your item.');
        var base, gst, tot; if (v.m === 'rem') { tot = A; base = A * 100 / (100 + R); gst = tot - base; } else { base = A; gst = A * R / 100; tot = base + gst; }
        return { label: v.m === 'rem' ? 'Price without GST' : 'Total with GST', num: v.m === 'rem' ? base : tot, fmt: function (x) { return '₹' + inr(x, 2); }, rows: [['Base price', '₹' + inr(base, 2)], ['GST amount', '₹' + inr(gst, 2)], ['CGST / SGST (each)', '₹' + inr(gst / 2, 2)], ['Total', '₹' + inr(tot, 2)]], note: 'Use the GST rate shown on your bill or the official rate for the item.' };
      } },
    percent: { title: 'Percentage Calculator', lead: 'Three everyday percentage questions answered in one place.', glyph: '％', category: 'Study', desc: 'X% of a number, what percent, and percentage change.',
      fields: [{ id: 'm', label: 'What do you want to find?', type: 'select', opts: [['of', 'X% of Y'], ['is', 'X is what % of Y'], ['chg', '% change from X to Y']] }, { id: 'x', label: 'X', type: 'number', ph: '20', step: 'any' }, { id: 'y', label: 'Y', type: 'number', ph: '450', step: 'any' }],
      run: function (v) {
        var X = num(v.x), Y = num(v.y); if (isNaN(X) || isNaN(Y)) return bad('Enter both numbers.');
        if (v.m === 'of') return { label: X + '% of ' + Y + ' is', num: X * Y / 100, fmt: function (n) { return inr(n, 2).replace(/\.00$/, ''); } };
        if (v.m === 'is') { if (Y === 0) return bad('Y cannot be zero.'); return { label: X + ' is this % of ' + Y, num: X * 100 / Y, fmt: function (n) { return inr(n, 2).replace(/\.00$/, '') + '%'; } }; }
        if (X === 0) return bad('X cannot be zero for a percentage change.'); var c = (Y - X) * 100 / Math.abs(X);
        return { label: 'Change from ' + X + ' to ' + Y, num: c, fmt: function (n) { return (n > 0 ? '+' : '') + inr(n, 2).replace(/\.00$/, '') + '%'; }, rows: [['Direction', c > 0 ? 'Increase' : (c < 0 ? 'Decrease' : 'No change')]] };
      } },
    discount: { title: 'Discount Calculator', lead: 'Know the real price after discounts and how much you save.', glyph: '🏷️', category: 'Money', desc: 'Final price after one or two discounts, and your total saving.',
      fields: [{ id: 'p', label: 'Original price (₹)', type: 'number', ph: '2999' }, { id: 'd1', label: 'Discount (%)', type: 'number', ph: '40' }, { id: 'd2', label: 'Extra discount (%) (optional)', type: 'number', ph: '10' }],
      run: function (v) {
        var P = num(v.p), a = num(v.d1) || 0, b = num(v.d2) || 0; if (!(P > 0) || a < 0 || a > 100 || b < 0 || b > 100) return bad('Enter a price and discounts between 0 and 100.');
        var f = P * (1 - a / 100) * (1 - b / 100); return { label: 'You pay', num: f, fmt: function (n) { return '₹' + inr(n, 2); }, rows: [['You save', '₹' + inr(P - f, 2)], ['Effective discount', ((P - f) * 100 / P).toFixed(1) + '%']], note: 'Two discounts do not add up. The second one applies on the already reduced price.' };
      } },
    split: { title: 'Bill Split & Tip', lead: 'Split a bill between friends, with an optional tip.', glyph: '🍽️', category: 'Daily', desc: 'Per-person share of a bill with tip.',
      fields: [{ id: 'b', label: 'Bill amount (₹)', type: 'number', ph: '2400' }, { id: 'n', label: 'Number of people', type: 'number', ph: '4', value: '2' }, { id: 't', label: 'Tip (%)', type: 'number', ph: '0', value: '0' }],
      run: function (v) {
        var B = num(v.b), N = Math.round(num(v.n)), T = num(v.t) || 0; if (!(B > 0) || !(N >= 1) || T < 0) return bad('Enter the bill and the number of people.');
        var tip = B * T / 100, tot = B + tip; return { label: 'Each person pays', num: tot / N, fmt: function (n) { return '₹' + inr(n, 2); }, rows: [['Tip', '₹' + inr(tip, 2)], ['Total bill', '₹' + inr(tot, 2)]] };
      } },
    marks: { title: 'Marks & Percentage', lead: 'Add up your marks and get your total, percentage and an estimated CGPA.', glyph: '📝', category: 'Study', desc: 'Total marks, percentage and class from a list of subject marks.',
      fields: [{ id: 'l', label: 'One subject per line, like 78/100 (max is 100 if you skip it)', type: 'textarea', ph: '78/100\n65/80\n88' }],
      run: function (v) {
        var got = 0, max = 0, n = 0, badLine = false; v.l.split('\n').forEach(function (ln) { ln = ln.trim(); if (!ln) return; var m = ln.match(/^(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?$/); if (!m) { badLine = true; return; } var o = +m[1], x = m[2] ? +m[2] : 100; if (x <= 0 || o > x) { badLine = true; return; } got += o; max += x; n++; });
        if (badLine || !n) return bad('Check each line. Use a format like 78/100, and marks cannot be more than the maximum.');
        var p = got * 100 / max, cls = p >= 75 ? 'Distinction' : p >= 60 ? 'First class' : p >= 50 ? 'Second class' : p >= 40 ? 'Pass class' : 'Below pass marks'; return { label: 'Your percentage', num: p, fmt: function (x) { return x.toFixed(2) + '%'; }, rows: [['Marks', got + ' out of ' + max], ['Subjects', n], ['Class (usual scale)', cls], ['Approx. CGPA (÷ 9.5)', (p / 9.5).toFixed(2)]], note: 'Class names and cut-offs differ by board and university.' };
      } },
    days: { title: 'Days Between Dates', lead: 'Count days, weeks and working days between two dates.', glyph: '📅', category: 'Daily', desc: 'Days, weeks and working days between any two dates.',
      fields: [{ id: 'a', label: 'From', type: 'date' }, { id: 'b', label: 'To', type: 'date' }],
      run: function (v) {
        if (!v.a || !v.b) return bad('Pick both dates.'); var a = new Date(v.a + 'T00:00:00'), b = new Date(v.b + 'T00:00:00'); if (a > b) { var t = a; a = b; b = t; }
        var d = Math.round((b - a) / 864e5), work = 0, c = new Date(a); while (c < b) { var w = c.getDay(); if (w !== 0 && w !== 6) work++; c.setDate(c.getDate() + 1); }
        return { label: 'Days between', num: d, fmt: function (n) { return Math.round(n) + ' days'; }, rows: [['In weeks', Math.floor(d / 7) + ' weeks ' + (d % 7) + ' days'], ['Working days (Mon to Fri)', work], ['Approx. months', (d / 30.44).toFixed(1)]], note: 'Public holidays are not removed from the working days.' };
      } },
    bmi: { title: 'BMI Calculator', lead: 'Check your body mass index from your height and weight.', glyph: '⚖️', category: 'Daily', desc: 'BMI and the usual adult category.',
      fields: [{ id: 'h', label: 'Height (cm)', type: 'number', ph: '170' }, { id: 'w', label: 'Weight (kg)', type: 'number', ph: '65', step: '0.1' }],
      run: function (v) {
        var h = num(v.h) / 100, w = num(v.w); if (!(h > 0.5 && h < 2.6) || !(w > 10 && w < 400)) return bad('Enter a height in cm and a weight in kg.');
        var b = w / (h * h), c = b < 18.5 ? 'Underweight' : b < 25 ? 'Normal range' : b < 30 ? 'Overweight' : 'Obese range'; var lo = 18.5 * h * h, hi = 24.9 * h * h;
        return { label: 'Your BMI', num: b, fmt: function (n) { return n.toFixed(1); }, rows: [['Category (adults)', c], ['Healthy weight for your height', lo.toFixed(1) + ' to ' + hi.toFixed(1) + ' kg']], note: 'BMI is only a rough guide and not a diagnosis. Talk to a doctor about your health.' };
      } },
    words: { title: 'Number to Words (Indian)', lead: 'Write any amount in words in the lakh and crore style, for cheques and forms.', glyph: '🔢', category: 'Exams & Forms', desc: 'Amount in words with lakh and crore, ready for cheques.',
      fields: [{ id: 'a', label: 'Amount (₹)', type: 'text', ph: '1,25,450.50' }],
      run: function (v) {
        var s = String(v.a).replace(/[,\s₹]/g, ''); if (!/^\d+(\.\d{1,2})?$/.test(s)) return bad('Enter a plain amount like 125450 or 125450.50.');
        var n = Math.floor(+s), p = Math.round((+s - n) * 100); if (n > 999999999999) return bad('That number is too large.');
        var t = 'Rupees ' + indianWords(n) + (p ? ' and ' + indianWords(p) + ' Paise' : '') + ' Only'; return { label: 'In words', text: t, rows: [['Number', '₹' + inr(n) + (p ? '.' + ('0' + p).slice(-2) : '')]] };
      } },
    password: { title: 'Strong Password Maker', lead: 'Create a random password that is hard to guess. Made on your device.', glyph: '🔐', category: 'Daily', desc: 'Random strong passwords with a strength estimate.',
      fields: [{ id: 'n', label: 'Length', type: 'number', ph: '16', value: '16' }, { id: 'k', label: 'Characters', type: 'select', opts: [['all', 'Letters, numbers and symbols'], ['an', 'Letters and numbers only'], ['num', 'Numbers only (PIN)']] }],
      run: function (v) {
        var n = Math.round(num(v.n)); if (!(n >= 4 && n <= 64)) return bad('Choose a length from 4 to 64.');
        var set = v.k === 'num' ? '0123456789' : v.k === 'an' ? 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' : 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_?', out = '', lim = Math.floor(4294967296 / set.length) * set.length, buf = new Uint32Array(1);
        var g = (typeof crypto !== 'undefined' ? crypto : require('crypto').webcrypto); while (out.length < n) { g.getRandomValues(buf); if (buf[0] < lim) out += set[buf[0] % set.length]; }
        var bits = Math.round(n * Math.log2(set.length)); return { label: 'Your password', text: out, mono: true, rows: [['Strength', bits < 40 ? 'Weak' : bits < 60 ? 'Okay' : bits < 80 ? 'Strong' : 'Very strong'], ['Estimated bits', bits]], note: 'Do not reuse it. Save it in a password manager, not in a chat.' };
      } },
    summary: { title: 'Text Summarizer', lead: 'Paste a long text and get the key sentences. Works on your device, nothing is sent.', glyph: '✂️', category: 'Study', desc: 'Pick the most important sentences from long notes or articles.',
      fields: [{ id: 't', label: 'Paste your text', type: 'textarea', ph: 'Paste notes, an article or a chapter here (English)...', rows: 9 }, { id: 'n', label: 'Summary length', type: 'select', opts: [['3', '3 sentences'], ['5', '5 sentences'], ['8', '8 sentences'], ['p25', 'About 25% of the text']] }],
      run: function (v) {
        var S = sentences(v.t); if (S.length < 5) return bad('Paste a longer text, at least 5 sentences.');
        var freq = {}; words(v.t).forEach(function (w) { if (w.length > 2 && STOP.indexOf(w) < 0) freq[w] = (freq[w] || 0) + 1; });
        var mx = 0; for (var k in freq) mx = Math.max(mx, freq[k]); var sc = S.map(function (s, i) { var ws = words(s).filter(function (w) { return freq[w]; }); var sum = 0; ws.forEach(function (w) { sum += freq[w] / mx; }); var len = words(s).length; var score = len < 5 ? 0 : sum / Math.pow(Math.max(len, 8), .6); if (i === 0) score *= 1.25; return { i: i, s: s, v: score }; });
        var want = v.n === 'p25' ? Math.max(3, Math.round(S.length * .25)) : +v.n; want = Math.min(want, S.length);
        var pick = sc.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, want).sort(function (a, b) { return a.i - b.i; });
        var out = pick.map(function (p) { return p.s; }).join(' '), before = words(v.t).length, after = words(out).length;
        return { label: 'Summary', text: out, rows: [['Original', before + ' words'], ['Summary', after + ' words'], ['Shorter by', Math.round(100 - after * 100 / before) + '%']], note: 'This picks existing sentences. It does not rewrite them, so it works best on well written English text.' };
      } },
    textstats: { title: 'Word Counter & Reading Time', lead: 'Count words, characters and sentences, and see the reading time and top keywords.', glyph: '🔎', category: 'Text', desc: 'Words, characters, reading time and the most used words.',
      fields: [{ id: 't', label: 'Paste or type your text', type: 'textarea', ph: 'Your essay, assignment or post...', rows: 9 }],
      run: function (v) {
        var t = v.t; if (!t.trim()) return bad('Paste some text first.'); var w = words(t), freq = {}; w.forEach(function (x) { if (x.length > 3 && STOP.indexOf(x) < 0) freq[x] = (freq[x] || 0) + 1; });
        var top = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 8).map(function (k) { return k + ' (' + freq[k] + ')'; }).join(', ');
        return { label: 'Words', num: t.trim().split(/\s+/).length, fmt: function (n) { return inr(Math.round(n)); }, rows: [['Characters (with spaces)', inr(t.length)], ['Characters (no spaces)', inr(t.replace(/\s/g, '').length)], ['Sentences', sentences(t).length], ['Paragraphs', t.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length], ['Reading time', Math.max(1, Math.round(w.length / 200)) + ' min'], ['Speaking time', Math.max(1, Math.round(w.length / 130)) + ' min'], ['Top words', top || '-']] };
      } },
    cleaner: { title: 'Text Cleaner & Case Changer', lead: 'Fix messy copied text in one tap.', glyph: '🧹', category: 'Text', desc: 'Remove extra spaces, change case, remove line breaks or duplicate lines.',
      fields: [{ id: 't', label: 'Paste your text', type: 'textarea', ph: 'Paste text here...', rows: 8 }, { id: 'a', label: 'What should I do?', type: 'select', opts: [['clean', 'Remove extra spaces and blank lines'], ['join', 'Join everything into one paragraph'], ['upper', 'UPPERCASE'], ['lower', 'lowercase'], ['title', 'Title Case'], ['sent', 'Sentence case'], ['dedupe', 'Remove duplicate lines'], ['sort', 'Sort lines A to Z'], ['num', 'Number each line']] }],
      run: function (v) {
        var t = v.t; if (!t.trim()) return bad('Paste some text first.');
        var o; switch (v.a) {
          case 'clean': o = t.split('\n').map(function (l) { return l.replace(/[ \t]+/g, ' ').trim(); }).filter(function (l, i, a) { return l || (a[i - 1] && i < a.length - 1); }).join('\n').trim(); break;
          case 'join': o = t.replace(/\s+/g, ' ').trim(); break; case 'upper': o = t.toUpperCase(); break; case 'lower': o = t.toLowerCase(); break; case 'title': o = titleCase(t); break;
          case 'sent': o = t.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); break;
          case 'dedupe': var seen = {}; o = t.split('\n').filter(function (l) { var k = l.trim().toLowerCase(); if (!k || seen[k]) return false; seen[k] = 1; return true; }).join('\n'); break;
          case 'sort': o = t.split('\n').filter(function (l) { return l.trim(); }).sort(function (a, b) { return a.localeCompare(b); }).join('\n'); break;
          default: o = t.split('\n').filter(function (l) { return l.trim(); }).map(function (l, i) { return (i + 1) + '. ' + l.trim(); }).join('\n');
        } return { label: 'Result', text: o };
      } },
    letter: { title: 'Application Letter Maker', lead: 'Fill a few details and get a clean, ready to send letter or email.', glyph: '✉️', category: 'Exams & Forms', desc: 'Leave, bonafide, NOC and internship letters in proper format.',
      fields: [{ id: 'k', label: 'Letter type', type: 'select', opts: [['leave', 'Leave application'], ['bonafide', 'Bonafide certificate request'], ['noc', 'NOC request'], ['intern', 'Internship request (email)']] }, { id: 'name', label: 'Your name', type: 'text', ph: 'Rahul Sharma' }, { id: 'cls', label: 'Class / course and roll no.', type: 'text', ph: 'B.Tech 2nd year, Roll 21' }, { id: 'to', label: 'To (Principal, HOD, Manager...)', type: 'text', ph: 'The Principal', value: 'The Principal' }, { id: 'inst', label: 'College / school / company', type: 'text', ph: 'ABC Institute of Technology' }, { id: 'why', label: 'Reason or purpose', type: 'textarea', ph: 'I have fever and the doctor advised rest.', rows: 3 }, { id: 'd', label: 'Dates or details (optional)', type: 'text', ph: 'from 10 Dec to 12 Dec 2026' }],
      run: function (v) {
        if (!v.name.trim() || !v.why.trim()) return bad('Fill your name and the reason.'); var d = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), N = v.name.trim(), C = v.cls.trim(), T = v.to.trim() || 'Sir/Madam', I = v.inst.trim(), W = v.why.trim().replace(/[.\s]+$/, ''), D = v.d.trim(), o;
        var sign = 'Yours sincerely,\n' + N + (C ? '\n' + C : '');
        if (v.k === 'leave') o = 'Date: ' + d + '\n\nTo,\n' + T + (I ? '\n' + I : '') + '\n\nSubject: Application for leave' + (D ? ' ' + D : '') + '\n\nRespected Sir/Madam,\n\nI am ' + N + (C ? ', a student of ' + C : '') + '. I kindly request you to grant me leave' + (D ? ' ' + D : '') + ' because ' + (/^I\b/.test(W) ? W : W.charAt(0).toLowerCase() + W.slice(1)) + '.\n\nI will complete any missed work after I return. I shall be grateful for your kind consideration.\n\n' + sign;
        else if (v.k === 'bonafide') o = 'Date: ' + d + '\n\nTo,\n' + T + (I ? '\n' + I : '') + '\n\nSubject: Request for a bonafide certificate\n\nRespected Sir/Madam,\n\nI am ' + N + (C ? ', a student of ' + C : '') + (I ? ' at ' + I : '') + '. I request you to issue me a bonafide certificate. I need it for the following purpose: ' + W + '.' + (D ? ' ' + D + '.' : '') + '\n\nKindly do the needful at the earliest. Thank you.\n\n' + sign;
        else if (v.k === 'noc') o = 'Date: ' + d + '\n\nTo,\n' + T + (I ? '\n' + I : '') + '\n\nSubject: Request for a No Objection Certificate (NOC)\n\nRespected Sir/Madam,\n\nI am ' + N + (C ? ', a student of ' + C : '') + '. I request a No Objection Certificate for the following reason: ' + W + '.' + (D ? ' ' + D + '.' : '') + '\n\nI assure you that this will not affect my studies or attendance. I will be thankful for your approval.\n\n' + sign;
        else o = 'Subject: Request for an internship opportunity' + (I ? ' at ' + I : '') + '\n\nDear ' + T + ',\n\nMy name is ' + N + (C ? ' and I am studying ' + C : '') + '. I am writing to ask if you have an internship opening' + (D ? ' ' + D : '') + '. ' + W.charAt(0).toUpperCase() + W.slice(1) + '.\n\nI am ready to learn, take responsibility and finish tasks on time. I have attached my resume for your review and would be happy to speak at your convenience.\n\nThank you for your time.\n\nRegards,\n' + N + (C ? '\n' + C : '') + '\n[Phone number] | [Email]';
        return { label: 'Your letter', text: o, note: 'Check the names and details, then copy it into your own email or paper.' };
      } },
    cover: { title: 'Cover Letter Maker', lead: 'Turn your skills and one achievement into a short, clean cover letter.', glyph: '💼', category: 'Career', desc: 'A professional cover letter from your role, skills and achievement.',
      fields: [{ id: 'n', label: 'Your name', type: 'text', ph: 'Priya Verma' }, { id: 'r', label: 'Job role', type: 'text', ph: 'Junior Data Analyst' }, { id: 'c', label: 'Company', type: 'text', ph: 'Acme Technologies' }, { id: 's', label: 'Your top 3 to 5 skills (comma separated)', type: 'text', ph: 'SQL, Excel, Power BI, Python' }, { id: 'a', label: 'One real achievement or project', type: 'textarea', ph: 'Built a sales dashboard that saved the team 5 hours every week.', rows: 3 }],
      run: function (v) {
        if (!v.n.trim() || !v.r.trim() || !v.c.trim() || !v.s.trim()) return bad('Fill your name, the role, the company and your skills.');
        var sk = v.s.split(',').map(function (x) { return x.trim(); }).filter(Boolean), list = sk.length > 1 ? sk.slice(0, -1).join(', ') + ' and ' + sk[sk.length - 1] : sk[0], A = v.a.trim().replace(/[.\s]+$/, '');
        var o = 'Dear Hiring Manager,\n\nI am excited to apply for the ' + v.r.trim() + ' role at ' + v.c.trim() + '. I bring skills in ' + list + ', and I enjoy turning them into work that helps a team.\n\n' + (A ? 'One example: ' + (/^I\b/.test(A) ? A : A.charAt(0).toLowerCase() + A.slice(1)) + '. This taught me to focus on results and to work carefully.\n\n' : '') + 'I would love to bring this energy to ' + v.c.trim() + '. My resume is attached, and I would be glad to discuss how I can contribute.\n\nThank you for your time and consideration.\n\nSincerely,\n' + v.n.trim();
        return { label: 'Your cover letter', text: o, note: 'Only keep claims that are true. Add one line about why you like this company to make it yours.' };
      } },
    picker: { title: 'Random Picker & Team Maker', lead: 'Pick a winner, shuffle an order or split people into teams.', glyph: '🎲', category: 'Daily', desc: 'Pick one name, shuffle a list or make fair teams.',
      fields: [{ id: 'l', label: 'One name or option per line', type: 'textarea', ph: 'Aman\nRiya\nKabir\nSana\nDev', rows: 6 }, { id: 'm', label: 'What do you want?', type: 'select', opts: [['one', 'Pick one'], ['order', 'Shuffle the order'], ['t2', 'Make 2 teams'], ['t3', 'Make 3 teams'], ['t4', 'Make 4 teams']] }],
      run: function (v) {
        var L = v.l.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); if (L.length < 2) return bad('Add at least 2 names, one per line.');
        var g = (typeof crypto !== 'undefined' ? crypto : require('crypto').webcrypto), b = new Uint32Array(1); function rnd(n) { g.getRandomValues(b); return b[0] % n; }
        var a = L.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
        if (v.m === 'one') return { label: 'The pick is', text: a[0], big: true, flicker: L };
        if (v.m === 'order') return { label: 'New order', text: a.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') };
        var k = +v.m.slice(1), teams = []; for (var q = 0; q < k; q++) teams.push([]); a.forEach(function (x, i) { teams[i % k].push(x); });
        return { label: 'Teams', text: teams.map(function (tm, i) { return 'Team ' + (i + 1) + ': ' + tm.join(', '); }).join('\n') };
      } }
  };
  TOOLS.typing = { title: 'Typing Speed Test', lead: 'Type the passage for 60 seconds and see your speed and accuracy.', glyph: '\u2328\uFE0F', category: 'Daily', desc: 'Test your typing speed in words per minute with live accuracy.', custom: true };
  TOOLS.countdown = { title: 'Exam Countdown', lead: 'A live countdown to your exam, interview or any big day.', glyph: '\u23F3', category: 'Study', desc: 'Live ticking countdown in days, hours, minutes and seconds.', custom: true };
  var ORDER = ['emi', 'sip', 'fd', 'gst', 'percent', 'discount', 'split', 'marks', 'days', 'bmi', 'words', 'password', 'summary', 'textstats', 'cleaner', 'letter', 'cover', 'picker', 'typing', 'countdown'];
  return { TOOLS: TOOLS, ORDER: ORDER, inr: inr, rs: rs, indianWords: indianWords };
});
