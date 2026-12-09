// Builds worker/resume-ai-worker.js (the file you paste into Cloudflare) from the template + the shared prompt.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tpl = fs.readFileSync(path.join(root, 'worker/worker.template.js'), 'utf8');
const prompt = fs.readFileSync(path.join(root, 'resume-ai-prompt.js'), 'utf8');
fs.writeFileSync(path.join(root, 'worker/resume-ai-worker.js'), tpl.replace('/*__PROMPT__*/', () => prompt));
console.log('Built worker/resume-ai-worker.js');
