/* Resume Match Checker: recruiter AI report (UI, streaming, safe rendering). */
(function () {
  'use strict';
  var P = window.ResumeAIPrompt, RM = window.RM, $ = function (id) { return document.getElementById(id); };
  if (!P || !RM || !$('aiOut')) return;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  var cfg = { endpoint: '', model: 'claude-sonnet-5-5' }, ctrl = null, full = '', raf = 0;
  var stop = $('aiStop'), status = $('aiStatus'), outBox = $('aiOut'), actions = $('aiActions'), sec = $('ai'), sub = $('aiSub');
  var devKey = ''; try { devKey = localStorage.getItem('rmAiKey') || ''; } catch (e) {}
  var cfgReady = fetch('ai-config.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (c) {
    if (c && typeof c.endpoint === 'string' && /^https:\/\//i.test(c.endpoint)) cfg.endpoint = c.endpoint;
    if (c && typeof c.model === 'string' && /^[a-z0-9.\-]+$/i.test(c.model)) cfg.model = c.model;
  });

  /* ---------- safe markdown ---------- */
  function inline(parent, text) {
    var re = /\*\*([^*]+)\*\*|`([^`]+)`/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      if (m[1] != null) parent.appendChild(el('strong', null, m[1])); else parent.appendChild(el('code', null, m[2]));
      last = re.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function copy(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
    else { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); }
  }
  function render(md) {
    var frag = document.createDocumentFragment(), lines = String(md).split('\n'), i = 0, list = null, para = null;
    function flush() { list = null; para = null; }
    while (i < lines.length) {
      var ln = lines[i], t = ln.trim(), m;
      if (/^```/.test(t)) {
        flush(); var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i].trim())) { code.push(lines[i]); i++; }
        i++;
        var box = el('div', 'aicode'), body = code.join('\n').replace(/^\n+|\n+$/g, '');
        var pre = el('pre', null, body), b = el('button', 'aicopy', 'Copy'); b.type = 'button';
        (function (txt, btn) { btn.addEventListener('click', function () { copy(txt, btn); }); })(body, b);
        box.appendChild(b); box.appendChild(pre); frag.appendChild(box); continue;
      }
      if ((m = /^(#{1,4})\s+(.*)$/.exec(t))) { flush(); frag.appendChild(el(m[1].length <= 2 ? 'h3' : 'h4', null, m[2])); i++; continue; }
      if (/^[-*]\s+/.test(t)) { if (!list || list.tagName !== 'UL') { list = el('ul'); frag.appendChild(list); para = null; } var li = el('li'); inline(li, t.replace(/^[-*]\s+/, '')); list.appendChild(li); i++; continue; }
      if (/^\d+[.)]\s+/.test(t)) { if (!list || list.tagName !== 'OL') { list = el('ol'); frag.appendChild(list); para = null; } var lo = el('li'); inline(lo, t.replace(/^\d+[.)]\s+/, '')); list.appendChild(lo); i++; continue; }
      if (/^---+$/.test(t)) { flush(); frag.appendChild(el('hr')); i++; continue; }
      if (!t) { flush(); i++; continue; }
      list = null; if (!para) { para = el('p'); frag.appendChild(para); } else para.appendChild(document.createElement('br'));
      inline(para, t); i++;
    }
    outBox.replaceChildren(frag);
  }
  function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; render(full); }); }

  /* ---------- plain text for download ---------- */
  function plain() {
    return full.replace(/^```.*$/gm, '').replace(/^#{1,4}\s+(.*)$/gm, function (_, h) { return '\n' + h.toUpperCase(); }).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------- local recruiter report (no AI service needed) ---------- */
  function list(a, n) { return (a || []).slice(0, n).map(function (m) { return typeof m === 'string' ? m : m.label; }); }
  function localReport(r, inp) {
    var matched = list(r.matched, 8), missing = list(r.missing, 12), L = [];
    L.push('## 1. Match summary', '- **ATS match score:** ' + r.score + '/100', '- **Keyword match:** ' + r.keywordScore + '/100', '- **Verdict:** ' + r.verdict.title + '. ' + r.verdict.text, '');
    L.push('## 2. Suggested headline', '```', ((r.title || 'Candidate') + (matched.length ? ' | ' + matched.slice(0, 5).join(' | ') : '')), '```', 'Built only from the title and skills already in the resume.', '');
    L.push('## 3. Skills already in the resume that the job asks for', matched.length ? matched.map(function (m) { return '- ' + m; }).join('\n') : '- None found.', '');
    L.push('## 4. Gaps (in the job description, not found in the resume)', missing.length ? missing.map(function (m) { return '- ' + m + ': add it only if you truly have this experience.'; }).join('\n') : '- No major keyword gaps found.', '');
    L.push('## 5. Questions to ask the candidate', missing.slice(0, 6).map(function (m) { return '- Do you have hands-on experience with ' + m + '? Where did you use it?'; }).join('\n') || '- No gap questions.', '- Work authorization, location, expected rate and notice period: pending confirmation.', '');
    L.push('## 6. Recommendation', '- ' + r.verdict.title + '. Confirm the gaps above with the candidate before submitting.', '');
    L.push('## 7. Message to the candidate', '```', 'Hi [Name], I have a role for [Job title] at [Company]. Your profile matches ' + (matched.slice(0, 4).join(', ') || 'several requirements') + '. Could you confirm your work authorization, location, rate and notice period, and tell me about your experience with ' + (missing.slice(0, 3).join(', ') || 'the requirements') + '? Thanks, [Your name]', '```', '');
    L.push('> Copy-ready bullets, exact placement of new lines and the full 12-part recruiter report need the AI report, which is not switched on for this site yet. Nothing above is invented: it is built only from your resume and the job description.');
    return L.join('\n');
  }

  /* ---------- run ---------- */
  function fail(msg) { status.textContent = ''; var m = $('aiMsg'); m.textContent = msg; m.hidden = false; reset(); }
  function reset() { stop.hidden = true; ctrl = null; }
  function start(result) {
    var inp = RM.getInputs(), m = $('aiMsg'); m.hidden = true; if (ctrl) ctrl.abort();
    sec.hidden = false; full = ''; outBox.replaceChildren(); actions.hidden = true; outBox.hidden = false; status.textContent = '';
    cfgReady.then(function () {
      var url, headers = { 'content-type': 'application/json' }, body;
      if (cfg.endpoint) { url = cfg.endpoint; body = JSON.stringify({ resume: inp.resume, jd: inp.jd, notes: '' }); }
      else if (/^sk-ant-/.test(devKey)) {
        url = 'https://api.anthropic.com/v1/messages';
        headers['x-api-key'] = devKey; headers['anthropic-version'] = '2023-06-01'; headers['anthropic-dangerous-direct-browser-access'] = 'true';
        body = JSON.stringify({ model: cfg.model, max_tokens: 6000, stream: true, system: P.SYSTEM, messages: [{ role: 'user', content: P.buildUserMessage({ resume: inp.resume, jd: inp.jd, notes: '' }) }] });
      }
      var tooLong = inp.resume.length > P.LIMITS.resume || inp.jd.length > P.LIMITS.jd;
      if (!url || tooLong) {
        sub.textContent = 'A recruiter-style summary built on your device. Nothing was sent anywhere.';
        full = localReport(result || RM.getResult(), inp); render(full); actions.hidden = false; return;
      }
      sub.textContent = 'Written by an AI service. Your resume and job description are sent to it only to create this report.';
      stream(url, headers, body);
    });
  }
  function stream(url, headers, body) {
    stop.hidden = false;
    status.textContent = 'Writing the recruiter report. This usually takes 30 to 90 seconds.';
    ctrl = new AbortController();
    fetch(url, { method: 'POST', headers: headers, body: body, signal: ctrl.signal }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) {
          var msg = ''; try { var j = JSON.parse(t); msg = (j.message) || (j.error && j.error.message) || ''; } catch (e) {}
          if (res.status === 429 && !msg) msg = 'Too many requests right now. Please wait a minute and try again.';
          throw new Error(msg || 'The report could not be created (error ' + res.status + '). Please try again.');
        });
      }
      var rd = res.body.getReader(), dec = new TextDecoder(), buf = '';
      function pump() {
        return rd.read().then(function (r) {
          if (r.done) return;
          buf += dec.decode(r.value, { stream: true });
          var parts = buf.split('\n\n'); buf = parts.pop();
          parts.forEach(function (ev) {
            var line = ev.split('\n').filter(function (l) { return l.indexOf('data:') === 0; })[0]; if (!line) return;
            var d; try { d = JSON.parse(line.slice(5)); } catch (e) { return; }
            if (d.type === 'content_block_delta' && d.delta && d.delta.type === 'text_delta') { full += d.delta.text; schedule(); }
            else if (d.type === 'error') throw new Error((d.error && d.error.message) || 'The AI service reported a problem.');
          });
          return pump();
        });
      }
      return pump();
    }).then(function () {
      render(full); reset();
      if (!full.trim()) return fail('The report came back empty. Please try again.');
      status.textContent = 'Done. Review every item before you act on it: suggestions marked "needs verification" must be confirmed with the candidate.';
      actions.hidden = false;
    }).catch(function (e) {
      if (e && e.name === 'AbortError') { status.textContent = 'Stopped.'; render(full); actions.hidden = !full.trim(); reset(); return; }
      var had = full.trim(); reset();
      if (!had) { try { full = localReport(RM.getResult(), RM.getInputs()); render(full); actions.hidden = false; sub.textContent = 'The AI report could not be reached, so this is the on-device summary.'; status.textContent = ''; return; } catch (x) {} }
      fail((e && e.message && !/Failed to fetch|NetworkError|Load failed/i.test(e.message)) ? e.message : 'Could not reach the AI service. Check your internet connection and try again.');
    });
  }
  window.RMAI = { start: start };
  stop.addEventListener('click', function () { if (ctrl) ctrl.abort(); });
  $('aiCopyAll').addEventListener('click', function () { copy(plain(), this); });
  $('aiTxt').addEventListener('click', function () { RM.save(new Blob([plain()], { type: 'text/plain;charset=utf-8' }), 'recruiter-report.txt'); });
  $('aiDocx').addEventListener('click', function () { RM.save(new Blob([RM.makeDocx(plain())], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), 'recruiter-report.docx'); });
})();
