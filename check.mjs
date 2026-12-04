import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const pattern = html.match(/<script type="application\/json" id="pattern">([\s\S]*?)<\/script>/)?.[1];
const script = html.match(/<script>\(\(\)=>\{"use strict";([\s\S]*?)<\/script>/)?.[1];
const checkStart = script?.indexOf('const root=JSON.parse');
const checkEnd = script?.indexOf('for(const [label,ok] of checks)');
if (pattern === undefined || checkStart === undefined || checkStart < 0 || checkEnd <= checkStart) {
  throw new Error('Could not locate the book data and self-checks.');
}

const checks = runInNewContext(
  script.slice(checkStart, checkEnd) + '\nchecks;',
  { $: () => ({ textContent: pattern }) },
  { timeout: 5000 },
);
if (checks.length !== 6) throw new Error('Expected six book self-checks.');
for (const [label, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
process.exitCode = checks.every(([, passed]) => passed) ? 0 : 1;

