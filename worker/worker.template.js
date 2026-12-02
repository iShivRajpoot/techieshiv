/* Resume AI report: Cloudflare Worker.
   Keeps your Anthropic API key secret, limits how often it can be used, and streams the answer back.
   GENERATED FILE: edit worker/worker.template.js or resume-ai-prompt.js, then run  node scripts/build-worker.mjs  */

/*__PROMPT__*/

const P = globalThis.ResumeAIPrompt;

function cors(env, origin) {
  const allowed = env.ALLOWED_ORIGIN || 'https://ishivrajpoot.github.io';
  return {
    'Access-Control-Allow-Origin': origin === allowed ? origin : allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
function json(status, body, headers) {
  return new Response(JSON.stringify(body), { status, headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, headers) });
}

async function bump(kv, key, limit) {
  const n = parseInt((await kv.get(key)) || '0', 10);
  if (n >= limit) return false;
  await kv.put(key, String(n + 1), { expirationTtl: 60 * 60 * 30 });
  return true;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || 'https://ishivrajpoot.github.io';
    const h = cors(env, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (request.method !== 'POST') return json(405, { error: 'method', message: 'Use POST.' }, h);
    if (origin !== allowed) return json(403, { error: 'origin', message: 'This address is not allowed to use the service.' }, h);
    if (!env.ANTHROPIC_API_KEY) return json(503, { error: 'setup', message: 'The service is not set up yet.' }, h);

    const len = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (len > 200000) return json(413, { error: 'size', message: 'The resume or job description is too long.' }, h);
    let body;
    try { body = await request.json(); } catch (e) { return json(400, { error: 'json', message: 'Bad request.' }, h); }
    const resume = typeof body.resume === 'string' ? body.resume : '', jd = typeof body.jd === 'string' ? body.jd : '', notes = typeof body.notes === 'string' ? body.notes : '';
    if (resume.trim().length < 200 || jd.trim().length < 200) return json(400, { error: 'short', message: 'Please provide the full resume and job description.' }, h);
    if (resume.length > P.LIMITS.resume || jd.length > P.LIMITS.jd) return json(413, { error: 'size', message: 'The resume or job description is too long.' }, h);

    /* spending protection: per visitor and overall, per day */
    if (!env.LIMITS && env.ALLOW_UNLIMITED !== '1') return json(503, { error: 'setup', message: 'Usage limits are not set up yet.' }, h);
    if (env.LIMITS) {
      const day = new Date().toISOString().slice(0, 10), ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await bump(env.LIMITS, 'g:' + day, parseInt(env.GLOBAL_DAILY || '100', 10)))) return json(429, { error: 'busy', message: 'The service has reached its limit for today. Please try again tomorrow.' }, h);
      if (!(await bump(env.LIMITS, 'i:' + day + ':' + ip, parseInt(env.PER_IP_DAILY || '3', 10)))) return json(429, { error: 'limit', message: 'You have used all reports for today. Please try again tomorrow.' }, h);
    }

    let up;
    try {
      up = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({
          model: env.MODEL || 'claude-sonnet-5-5', max_tokens: 6000, stream: true, system: P.SYSTEM,
          messages: [{ role: 'user', content: P.buildUserMessage({ resume, jd, notes }) }]
        })
      });
    } catch (e) { return json(502, { error: 'upstream', message: 'Could not reach the AI service. Please try again.' }, h); }
    if (!up.ok || !up.body) return json(502, { error: 'upstream', message: 'The AI service had a problem. Please try again in a moment.' }, h);
    return new Response(up.body, { status: 200, headers: Object.assign({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }, h) });
  }
};
