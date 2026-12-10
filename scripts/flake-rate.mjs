// Reads a Playwright JSON report and prints a pass rate per test.
// Usage: node scripts/flake-rate.mjs flaky-results.json
import { readFileSync, appendFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const stats = new Map();

function walk(suite, file = suite.file) {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const key = `${file} › ${spec.title}`;
      const s = stats.get(key) ?? { runs: 0, passed: 0 };
      for (const r of t.results) {
        s.runs++;
        if (r.status === 'passed') s.passed++;
      }
      stats.set(key, s);
    }
  }
  for (const child of suite.suites ?? []) walk(child, child.file ?? file);
}
report.suites.forEach((s) => walk(s));

const rows = [...stats.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([name, s]) => {
    const rate = Math.round((s.passed / s.runs) * 100);
    const verdict = rate === 100 ? 'stable' : rate === 0 ? 'always fails' : 'FLAKY';
    return `| ${name} | ${s.passed}/${s.runs} | ${rate}% | ${verdict} |`;
  });

const table = ['| Test | Passed | Pass rate | Verdict |', '|---|---|---|---|', ...rows].join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Flake detector\n\n${table}\n`);
}
