/* Resume vs Job Description matcher: core logic (runs fully in the browser, no network).
   Works as a plain <script> (window.ResumeCore) and in Node (module.exports) for tests. */
(function (root) {
  'use strict';

  /* ---------- text normalising ---------- */
  var SPECIAL = [
    [/c\+\+/g, ' cplusplus '], [/c#/g, ' csharp '], [/\.net\b/g, ' dotnet '], [/node\.?js/g, ' node '],
    [/react\.?js/g, ' react '], [/vue\.?js/g, ' vue '], [/next\.?js/g, ' nextjs '], [/express\.?js/g, ' express '],
    [/ci\s*\/\s*cd/g, ' cicd '], [/a\s*\/\s*b test/g, ' ab test '], [/\bms[\s-]+excel\b|\bmicrosoft excel\b/g, ' excel '],
    [/\bpower\s*bi\b|\bpowerbi\b/g, ' powerbi '], [/&/g, ' and ']
  ];
  var CANON = { js: 'javascript', ts: 'typescript', ml: 'machine learning', ai: 'artificial intelligence', nlp: 'natural language processing',
    k8s: 'kubernetes', gcp: 'google cloud', postgres: 'postgresql', mongo: 'mongodb', reactjs: 'react', nodejs: 'node',
    powerbi: 'power bi', cplusplus: 'c++', csharp: 'c#', dotnet: '.net', cicd: 'ci/cd', nextjs: 'next.js' };
  var BACK = { cplusplus: 'c++', csharp: 'c#', dotnet: '.net', cicd: 'ci/cd', nextjs: 'next.js', powerbi: 'power bi' };

  function norm(text) {
    var t = ' ' + String(text || '').toLowerCase() + ' ';
    SPECIAL.forEach(function (p) { t = t.replace(p[0], p[1]); });
    t = t.replace(/[^a-z0-9]+/g, ' ');
    t = t.replace(/\b[a-z0-9]+\b/g, function (w) { return Object.prototype.hasOwnProperty.call(CANON, w) && w !== 'cplusplus' && w !== 'csharp' && w !== 'dotnet' && w !== 'cicd' && w !== 'nextjs' && w !== 'powerbi' ? CANON[w] : w; });
    return ' ' + t.replace(/\s+/g, ' ').trim() + ' ';
  }
  function show(term) { return term.split(' ').map(function (w) { return BACK[w] || w; }).join(' '); }
  function has(normText, term) { return normText.indexOf(' ' + term + ' ') > -1; }
  function stem(w) { if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y'; if (w.length > 4 && /[^s]s$/.test(w)) return w.slice(0, -1); return w; }

  /* ---------- skills dictionary (normalised form) ---------- */
  var SKILLS = ('python java javascript typescript cplusplus csharp c go golang rust kotlin swift php ruby scala r matlab sql nosql html css sass ' +
    'react angular vue nextjs node express django flask fastapi spring spring boot dotnet laravel redux jquery bootstrap tailwind ' +
    'android ios flutter react native mobile development web development full stack frontend backend rest api graphql microservices ' +
    'mysql postgresql mongodb redis firebase oracle sqlite elasticsearch kafka rabbitmq ' +
    'aws azure google cloud docker kubernetes terraform jenkins git github gitlab cicd linux bash devops ansible nginx ' +
    'machine learning deep learning artificial intelligence natural language processing computer vision data science data analysis data analytics data engineering data visualization ' +
    'pandas numpy scikit learn tensorflow pytorch keras opencv spark hadoop airflow etl tableau power bi excel google sheets looker statistics ' +
    'generative ai llm prompt engineering langchain ' +
    'testing unit testing selenium automation qa manual testing jira postman cybersecurity networking ' +
    'agile scrum kanban project management product management stakeholder management risk management business analysis requirement gathering ' +
    'communication leadership teamwork problem solving critical thinking time management negotiation presentation public speaking customer service ' +
    'seo sem google analytics google ads facebook ads social media marketing content marketing content writing copywriting email marketing digital marketing market research brand management ' +
    'sales lead generation crm salesforce hubspot b2b b2c cold calling account management business development ' +
    'financial modeling accounting bookkeeping tally gst taxation auditing budgeting forecasting financial analysis valuation ' +
    'recruitment talent acquisition onboarding payroll hr operations employee engagement ' +
    'figma photoshop illustrator canva ui design ux design wireframing prototyping video editing ' +
    'supply chain logistics inventory procurement operations management six sigma lean autocad solidworks ' +
    'btech mtech mba bca mca bachelor master degree').split(' ');
  // multi-word entries were split above; rebuild the known phrases explicitly
  var PHRASES = ['spring boot', 'react native', 'mobile development', 'web development', 'full stack', 'rest api', 'google cloud', 'machine learning', 'deep learning',
    'artificial intelligence', 'natural language processing', 'computer vision', 'data science', 'data analysis', 'data analytics', 'data engineering', 'data visualization',
    'scikit learn', 'power bi', 'google sheets', 'generative artificial intelligence', 'prompt engineering', 'unit testing', 'manual testing', 'project management', 'product management',
    'stakeholder management', 'risk management', 'business analysis', 'requirement gathering', 'problem solving', 'critical thinking', 'time management', 'public speaking',
    'customer service', 'google analytics', 'google ads', 'facebook ads', 'social media marketing', 'content marketing', 'content writing', 'email marketing', 'digital marketing',
    'market research', 'brand management', 'lead generation', 'cold calling', 'account management', 'business development', 'financial modeling', 'financial analysis',
    'talent acquisition', 'employee engagement', 'ui design', 'ux design', 'video editing', 'supply chain', 'inventory management', 'operations management', 'six sigma'];
  var SINGLE = {}; SKILLS.forEach(function (s) { SINGLE[s] = 1; });
  // words that only make sense inside a phrase must not count alone
  ['spring', 'boot', 'native', 'mobile', 'web', 'full', 'stack', 'rest', 'google', 'cloud', 'machine', 'learning', 'deep', 'intelligence', 'natural', 'language', 'processing',
    'vision', 'science', 'analysis', 'analytics', 'engineering', 'visualization', 'scikit', 'sheets', 'generative', 'prompt', 'unit', 'manual', 'project', 'product',
    'stakeholder', 'risk', 'requirement', 'gathering', 'problem', 'solving', 'critical', 'thinking', 'time', 'public', 'speaking', 'customer', 'service', 'ads', 'facebook',
    'social', 'media', 'marketing', 'content', 'email', 'digital', 'market', 'research', 'brand', 'lead', 'generation', 'cold', 'calling', 'account', 'business', 'development',
    'financial', 'modeling', 'talent', 'acquisition', 'employee', 'engagement', 'design', 'video', 'editing', 'supply', 'chain', 'operations', 'six', 'sigma', 'power', 'bi', 'ui', 'ux',
    'degree', 'bachelor', 'master', 'c', 'r', 'go', 'testing', 'management', 'writing', 'api'].forEach(function (w) { delete SINGLE[w]; });
  ['r', 'go', 'c'].forEach(function (w) { delete SINGLE[w]; });
  var DICT = Object.keys(SINGLE).concat(PHRASES);

  var STOP = ('a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your ' +
    'experience experienced years year ability able work working works team teams role roles strong good great knowledge skills skill required require requirements requirement responsibilities responsibility preferred candidate candidates company job position looking join opportunity including include includes etc plus must using use used new etc across within well related relevant like need needs needed ensure help support day daily key high excellent willing proven demonstrated understanding familiarity hands apply applicant ideal equal employer location salary benefits full time part etc via per').split(' ');
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });

  /* ---------- JD keyword extraction ---------- */
  var REQ_HEAD = /(requirement|qualification|must have|must-have|what you.?ll need|what we.?re looking|who you are|you have|skills required|key skills|eligibility|mandatory|you bring|about you)/i;
  var PREF_HEAD = /(nice to have|nice-to-have|preferred|bonus|good to have|desirable|a plus|added advantage)/i;
  var OTHER_HEAD = /(responsibilit|what you.?ll do|about us|about the|benefits|perks|we offer|why join|our company|how to apply)/i;

  function zoneLines(jd) {
    var zone = 'neutral', out = [];
    String(jd || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim(); if (!line) return;
      var isHead = line.length < 70 && !/[.;]$/.test(line) && (/:$/.test(line) || line.split(' ').length <= 6);
      if (isHead) { if (PREF_HEAD.test(line)) zone = 'pref'; else if (REQ_HEAD.test(line)) zone = 'req'; else if (OTHER_HEAD.test(line)) zone = 'other'; }
      var strong = /\b(required|must|mandatory|proficient|expert|essential)\b/i.test(line);
      out.push({ text: line, zone: strong && zone !== 'pref' ? 'req' : zone });
    });
    return out;
  }

  function extractKeywords(jd) {
    var lines = zoneLines(jd), found = {};
    function add(term, zone, kind) {
      var f = found[term] || (found[term] = { term: term, count: 0, zone: 'neutral', kind: kind });
      f.count++;
      var rank = { pref: 0, other: 1, neutral: 2, req: 3 };
      if (rank[zone] > rank[f.zone]) f.zone = zone;
    }
    var wordFreq = {}, covered = {};
    lines.forEach(function (l) {
      var n = norm(l.text);
      DICT.forEach(function (d) { if (has(n, d)) { var c = n.split(' ' + d + ' ').length - 1; for (var i = 0; i < Math.max(1, c); i++) add(d, l.zone, 'skill'); d.split(' ').forEach(function (w) { covered[w] = 1; }); } });
      n.trim().split(' ').forEach(function (w) {
        if (w.length < 4 || STOPSET[w] || /^\d+$/.test(w)) return;
        var s = stem(w); wordFreq[s] = (wordFreq[s] || 0) + 1;
        if (!wordFreq['_z' + s]) wordFreq['_z' + s] = l.zone;
        else if (l.zone === 'req') wordFreq['_z' + s] = 'req';
      });
    });
    var list = Object.keys(found).map(function (k) {
      var f = found[k], w = 2 + (f.zone === 'req' ? 1 : 0) - (f.zone === 'pref' ? 0.75 : 0) + Math.min(f.count - 1, 3) * 0.25;
      return { term: f.term, weight: w, zone: f.zone, count: f.count, kind: 'skill' };
    });
    // frequent non-dictionary words (domain terms such as "clinical", "compliance")
    Object.keys(wordFreq).filter(function (k) { return k.charAt(0) !== '_' && wordFreq[k] >= 3 && !covered[k] && !SINGLE[k]; })
      .sort(function (a, b) { return wordFreq[b] - wordFreq[a]; }).slice(0, 12).forEach(function (k) {
        var z = wordFreq['_z' + k];
        list.push({ term: k, weight: 1 + Math.min(wordFreq[k] - 3, 3) * 0.2 + (z === 'req' ? 0.5 : 0), zone: z, count: wordFreq[k], kind: 'term' });
      });
    list.sort(function (a, b) { return b.weight - a.weight; });
    return list.slice(0, 40);
  }

  /* ---------- resume checks ---------- */
  var WEAK = [
    [/\bresponsible for\b/i, 'Managed'], [/\bworked on\b/i, 'Developed'], [/\bhelped to\b/i, 'Supported'], [/\bhelped\b/i, 'Supported'],
    [/\bhandled\b/i, 'Managed'], [/\bwas involved in\b/i, 'Contributed to'], [/\bassisted in\b/i, 'Supported'], [/\bassisted with\b/i, 'Supported'],
    [/\btasked with\b/i, 'Delivered'], [/\bparticipated in\b/i, 'Contributed to'], [/\bduties included\b/i, 'Delivered']
  ];
  function matchCase(src, rep) { return src.charAt(0) === src.charAt(0).toUpperCase() ? rep : rep.charAt(0).toLowerCase() + rep.slice(1); }

  function weakVerbFixes(text) {
    var fixes = [];
    String(text || '').split(/\r?\n/).forEach(function (line, i) {
      var after = line, changed = false;
      WEAK.forEach(function (w) { if (w[0].test(after)) { after = after.replace(w[0], function (m) { return matchCase(m, w[1]); }); changed = true; } });
      if (changed) fixes.push({ line: i, before: line.trim(), after: after.trim(), full: after });
    });
    return fixes;
  }
  function applyFixes(text, fixes) {
    var lines = String(text || '').split(/\r?\n/);
    fixes.forEach(function (f) { lines[f.line] = f.full; });
    return lines.join('\n');
  }

  function bulletLines(text) {
    return String(text || '').split(/\r?\n/).map(function (l, i) { return { i: i, t: l.trim() }; })
      .filter(function (o) { return o.t.length > 45 && (/^[•\-*▪●–]/.test(o.t) || /^[A-Z][a-z]+(ed|ing|e)\b/.test(o.t)); });
  }

  var SECTION_RES = {
    summary: /^\s*(professional\s+)?(summary|objective|profile|about me|career objective)\b/im,
    skills: /^\s*(technical\s+|key\s+|core\s+)?skills?\b/im,
    experience: /^\s*(work\s+|professional\s+)?(experience|employment|internships?)\b/im,
    education: /^\s*education\b|^\s*academic/im,
    projects: /^\s*(academic\s+|personal\s+)?projects?\b/im
  };

  function resumeFacts(text) {
    var t = String(text || ''), words = (t.match(/\S+/g) || []).length;
    var sections = {}; Object.keys(SECTION_RES).forEach(function (k) { sections[k] = SECTION_RES[k].test(t); });
    var email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(t), phone = /(\+?\d[\d\s-]{8,}\d)/.test(t), profile = /linkedin\.com|github\.com/i.test(t);
    var bullets = bulletLines(t), withNum = bullets.filter(function (b) { return /\d/.test(b.t); }).length;
    var maxYears = 0; (t.match(/(\d{1,2})\s*\+?\s*years?/gi) || []).forEach(function (m) { maxYears = Math.max(maxYears, parseInt(m, 10)); });
    return { words: words, sections: sections, email: email, phone: phone, profile: profile, bullets: bullets, bulletsWithNumbers: withNum, maxYears: maxYears };
  }
  function qualityScore(f) {
    var q = (f.email ? 15 : 0) + (f.phone ? 10 : 0) + (f.profile ? 5 : 0);
    q += Object.keys(f.sections).filter(function (k) { return f.sections[k]; }).length * 10;
    var ratio = f.bullets.length ? f.bulletsWithNumbers / f.bullets.length : 0;
    q += ratio >= 0.3 ? 10 : ratio >= 0.15 ? 5 : 0;
    q += f.words >= 250 && f.words <= 900 ? 10 : f.words >= 150 ? 5 : 0;
    return Math.min(100, q);
  }

  function jdTitle(jd) {
    var m = /(?:job title|position|role|designation)\s*[:\-–]\s*(.+)/i.exec(jd || '');
    if (m) return m[1].trim().slice(0, 70);
    var first = String(jd || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean)[0] || '';
    return first.length > 0 && first.length <= 70 ? first.replace(/[:\-–]+$/, '') : '';
  }
  function jdYears(jd) {
    var max = 0;
    String(jd || '').split(/\r?\n/).forEach(function (l) { if (/experience/i.test(l)) (l.match(/(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?years?/gi) || []).forEach(function (m) { max = Math.max(max, parseInt(m, 10)); }); });
    return max;
  }

  /* ---------- main analysis ---------- */
  function analyze(resume, jd) {
    var rn = norm(resume), kws = extractKeywords(jd);
    var matched = [], missing = [], totalW = 0, gotW = 0;
    kws.forEach(function (k) {
      var ok = has(rn, k.term) || (k.kind === 'term' && rn.indexOf(' ' + k.term) > -1);
      totalW += k.weight;
      var item = { term: k.term, label: show(k.term), weight: k.weight, must: k.zone === 'req' || k.weight >= 3, kind: k.kind };
      if (ok) { gotW += k.weight; matched.push(item); } else missing.push(item);
    });
    var kw = totalW ? Math.round(gotW / totalW * 100) : 0;
    var facts = resumeFacts(resume), quality = qualityScore(facts);
    var score = Math.round(kw * 0.85 + quality * 0.15);
    if (kw < 30) score = Math.min(score, 45);

    var verdict;
    if (!kws.length) verdict = { key: 'unknown', title: 'Not enough information', text: 'We could not find clear skills in the job description. Paste the full text, including the requirements section.' };
    else if (score >= 75) verdict = { key: 'apply', title: 'Apply: strong match', text: 'Your resume already covers most of what this job asks for. Fix the small items below and apply.' };
    else if (score >= 55) verdict = { key: 'update', title: 'Apply after updating your resume', text: 'You match a good part of the job. Add the missing keywords that you genuinely have, and apply.' };
    else if (score >= 40) verdict = { key: 'weak', title: 'Weak match right now', text: 'Many requirements are not visible in your resume. Improve it first, or look for roles closer to your skills.' };
    else verdict = { key: 'no', title: 'Not a good match right now', text: 'The job asks for a lot that your resume does not show. Consider a closer role, or build these skills first.' };

    var yearsNeeded = jdYears(jd), changes = [];
    var must = missing.filter(function (m) { return m.must; }).slice(0, 8), rest = missing.filter(function (m) { return !m.must; }).slice(0, 6);
    if (missing.length) changes.push({ type: 'keywords', title: 'Add the missing keywords you genuinely have', detail: 'Put them in your Skills section, and use the important ones in a project or experience bullet too. Do not add skills you do not have.', items: must.concat(rest).map(function (m) { return m.label; }) });

    var title = jdTitle(jd);
    var top = matched.slice(0, 3).map(function (m) { return m.label; });
    changes.push({ type: 'summary', title: 'Match your summary to this role', detail: 'Start your resume with a one-line summary that uses the job title and your strongest matching skills. Fill in the brackets with your real details.',
      sample: (facts.sections.summary ? 'Update your summary: ' : 'Add this line under your name: ') + '[Your level, e.g. Final-year B.Tech student] ' + (title ? 'applying for ' + title : 'seeking this role') + (top.length ? ', with hands-on experience in ' + top.join(', ') : '') + '.' });

    var fixes = weakVerbFixes(resume);
    if (fixes.length) changes.push({ type: 'verbs', title: 'Replace weak phrases with action verbs', detail: 'These replacements are already applied in your updated resume below.', pairs: fixes.slice(0, 6).map(function (f) { return { before: f.before, after: f.after }; }) });

    var noNum = facts.bullets.filter(function (b) { return !/\d/.test(b.t); });
    if (noNum.length) changes.push({ type: 'numbers', title: 'Add a number to these bullets', detail: 'Recruiters look for proof. Add a real figure such as a percentage, time saved, users or amount.', lines: noNum.slice(0, 5).map(function (b) { return b.t; }) });

    var miss = []; if (!facts.sections.summary) miss.push('Summary'); if (!facts.sections.skills) miss.push('Skills'); if (!facts.sections.experience && !facts.sections.projects) miss.push('Experience or Projects'); if (!facts.sections.education) miss.push('Education');
    if (miss.length) changes.push({ type: 'sections', title: 'Add the missing sections', detail: 'Applicant tracking systems look for standard section headings.', items: miss });

    var contact = []; if (!facts.email) contact.push('Email'); if (!facts.phone) contact.push('Phone number'); if (!facts.profile) contact.push('LinkedIn or GitHub link');
    if (contact.length) changes.push({ type: 'contact', title: 'Add your contact details', detail: 'Missing: ' + contact.join(', ') + '.', items: contact });

    var pron = String(resume || '').split(/\r?\n/).filter(function (l) { return /^\s*[•\-*]?\s*(i|my)\s/i.test(l); }).slice(0, 3).map(function (l) { return l.trim(); });
    if (pron.length) changes.push({ type: 'pronouns', title: 'Remove "I" and "my" from bullets', detail: 'Start each bullet with an action verb instead.', lines: pron });

    if (facts.words > 900) changes.push({ type: 'length', title: 'Shorten your resume', detail: 'It has about ' + facts.words + ' words. Keep it to one page (about 400 to 700 words) for early-career roles.' });
    else if (facts.words < 150) changes.push({ type: 'length', title: 'Add more detail', detail: 'It has only about ' + facts.words + ' words. Add projects, internships and achievements.' });

    if (yearsNeeded >= 2 && facts.maxYears < yearsNeeded) changes.push({ type: 'years', title: 'Experience level', detail: 'The job asks for about ' + yearsNeeded + '+ years of experience, and your resume does not clearly show that much. If you are below this level, apply only if you match most other requirements.' });

    return { score: score, keywordScore: kw, quality: quality, verdict: verdict, matched: matched, missing: missing, changes: changes, facts: facts, fixes: fixes, title: title, keywordCount: kws.length };
  }

  /* ---------- updated resume helpers ---------- */
  function addSkill(text, skill) {
    var t = String(text || '');
    if (has(norm(t), norm(skill).trim())) return t;
    var lines = t.split(/\r?\n/), idx = -1;
    for (var i = 0; i < lines.length; i++) if (/^\s*(technical\s+|key\s+|core\s+)?skills?\s*[:\-–]/i.test(lines[i])) { idx = i; break; }
    if (idx > -1) { lines[idx] = lines[idx].replace(/[\s,;]+$/, '') + ', ' + skill; return lines.join('\n'); }
    var h = -1; for (var j = 0; j < lines.length; j++) if (/^\s*(technical\s+|key\s+|core\s+)?skills?\s*$/i.test(lines[j])) { h = j; break; }
    if (h > -1) {
      var k = h + 1; while (k < lines.length && !lines[k].trim()) k++;
      if (k < lines.length && !isHeading(lines[k])) {
        var s0 = k; while (k < lines.length && lines[k].trim() && !isHeading(lines[k])) k++;
        if (k - s0 === 1 && lines[s0].indexOf(',') > -1) { lines[s0] = lines[s0].replace(/[\s,;]+$/, '') + ', ' + skill; return lines.join('\n'); }
        lines.splice(k, 0, skill); return lines.join('\n');
      }
      lines.splice(h + 1, 0, skill); return lines.join('\n');
    }
    return t.replace(/\s+$/, '') + '\n\nSKILLS\n' + skill + '\n';
  }

  /* ---------- DOCX writer (no libraries) ---------- */
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var local = [].concat(u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(local), name, data);
      central.push({ name: name, crc: crc, size: data.length, offset: offset });
      offset += local.length + name.length + data.length;
    });
    var cdStart = offset;
    central.forEach(function (c) {
      var h = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.size), u32(c.size), u16(c.name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.offset));
      parts.push(new Uint8Array(h), c.name); offset += h.length + c.name.length;
    });
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(central.length), u16(central.length), u32(offset - cdStart), u32(cdStart), u16(0));
    parts.push(new Uint8Array(end));
    var total = parts.reduce(function (s, p) { return s + p.length; }, 0), out = new Uint8Array(total), pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
  var HEAD_RE = /^(summary|objective|profile|professional summary|career objective|skills|technical skills|key skills|experience|work experience|professional experience|internships?|education|projects?|academic projects?|certifications?|achievements?|awards?|languages?|interests?|links?)\s*:?$/i;
  function isHeading(l) { var t = l.trim(); return t.length > 2 && t.length < 40 && (HEAD_RE.test(t) || (/^[A-Z0-9 &\/,-]+$/.test(t) && /[A-Z]{3}/.test(t))); }
  function makeDocx(text) {
    var paras = String(text || '').split(/\r?\n/).map(function (line, i) {
      var t = line.replace(/\s+$/, ''); if (!t.trim()) return '<w:p/>';
      var head = isHeading(t), name = i === 0, bullet = /^\s*[•\-*▪●–]\s+/.test(t);
      var body = bullet ? '• ' + t.replace(/^\s*[•\-*▪●–]\s+/, '') : t.trim();
      var rpr = '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>' + (head || name ? '<w:b/>' : '') + '<w:sz w:val="' + (name ? 32 : head ? 24 : 22) + '"/></w:rPr>';
      var ppr = '<w:pPr><w:spacing w:before="' + (head ? 160 : 0) + '" w:after="' + (head ? 60 : 40) + '"/>' + (bullet ? '<w:ind w:left="360" w:hanging="220"/>' : '') + (head ? '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="999999"/></w:pBdr>' : '') + '</w:pPr>';
      return '<w:p>' + ppr + '<w:r>' + rpr + '<w:t xml:space="preserve">' + esc(body) + '</w:t></w:r></w:p>';
    }).join('');
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + paras + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="1000" w:bottom="900" w:left="1000" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>';
    return zip([
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: 'word/document.xml', data: doc }
    ]);
  }

  var api = { analyze: analyze, extractKeywords: extractKeywords, weakVerbFixes: weakVerbFixes, applyFixes: applyFixes, addSkill: addSkill, makeDocx: makeDocx, isHeading: isHeading, norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ResumeCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
