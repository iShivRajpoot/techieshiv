// Checks that every official link in scholarships.json still opens.
// Run by .github/workflows/check-scholarship-links.yml. A failing run means
// at least one link needs a human look (GitHub emails the repo owner).
import { readFileSync } from 'node:fs';

const { schemes } = JSON.parse(readFileSync(new URL('../scholarships.json', import.meta.url), 'utf8'));
const links = [...new Set(schemes.map(s => s.link))];
const bad = [];

for (const url of links) {
  try {
    const r = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'Mozilla/5.0 (link-check for techieshiv)' }
    });
    // 403/429 usually means the site blocks bots, not that the page is gone.
    if (r.status >= 400 && r.status !== 403 && r.status !== 429) bad.push(`${url} -> HTTP ${r.status}`);
    else console.log(`OK   ${url} (${r.status})`);
  } catch (e) {
    bad.push(`${url} -> ${e.name}: ${e.message}`);
  }
}

const stale = schemes.filter(s => !s.verified || (Date.now() - new Date(s.verified)) / 864e5 > 120);
stale.forEach(s => console.log(`::warning::${s.id} not verified in 120+ days (verified=${s.verified || 'never'})`));

if (bad.length) {
  console.error('\nBroken or unreachable links:\n' + bad.join('\n'));
  process.exit(1);
}
