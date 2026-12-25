// Turns results.json from the last test run into a test execution report.
// Usage: npm test; npm run report -- "Cycle 1" v1.0 > docs/test-report-cycle-1.md
import { readFileSync } from 'node:fs';

const [cycle = 'Latest run', build = 'working copy'] = process.argv.slice(2);
const { suites, stats } = JSON.parse(readFileSync('results.json', 'utf8'));

const results = new Map();
for (const spec of suites.flatMap((s) => s.specs)) results.set(spec.title.slice(0, 5), spec.ok ? 'Pass' : 'FAIL');

// The first four CSV columns never contain commas or quotes.
const cases = readFileSync('docs/test-cases.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split(',', 4));

// Every written test case must have a test, and every test must have a written case.
const ids = new Set(cases.map(([id]) => id));
const gaps = [...ids].filter((id) => !results.has(id)).concat([...results.keys()].filter((id) => !ids.has(id)));
if (gaps.length) {
  console.error(`Test cases and tests do not match: ${gaps.join(', ')}`);
  process.exit(1);
}

const failed = [...results.values()].filter((r) => r === 'FAIL').length;
console.log(`# Test execution report: ${cycle}

| Build | Run at (UTC) | Browser | Executed | Passed | Failed | Pass rate |
|---|---|---|---|---|---|---|
| ${build} | ${stats.startTime.slice(0, 16).replace('T', ' ')} | Chromium | ${results.size} | ${results.size - failed} | ${failed} | ${Math.round(((results.size - failed) / results.size) * 100)}% |

| Test case | Requirement | Title | Layer | Result |
|---|---|---|---|---|
${cases.map(([id, req, title, layer]) => `| ${id} | ${req} | ${title} | ${layer} | ${results.get(id)} |`).join('\n')}`);
