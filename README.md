# Flaky Test Playbook

[![CI](https://github.com/rajat96689/flaky-test-playbook/actions/workflows/ci.yml/badge.svg)](https://github.com/rajat96689/flaky-test-playbook/actions/workflows/ci.yml)
[![Live reports](https://img.shields.io/badge/reports-GitHub%20Pages-blue)](https://rajat96689.github.io/flaky-test-playbook/)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright)

Flaky tests cost teams more than missing tests: people stop trusting CI, re-run until green, and real bugs slip through.
This repo reproduces **six real causes of flakiness** against a small demo app, then shows the fix for each one.

- `tests/flaky/` holds the broken version of each test, exactly as it's often written.
- `tests/fixed/` holds the fixed version.
- CI runs the **fixed suite 20 times in parallel with zero retries** and it must be 100% green.
- CI also runs the flaky examples 10 times each and **measures their pass rate** with a small flake detector.

**Live reports:** https://rajat96689.github.io/flaky-test-playbook/

**45-second demo video:** [docs/demo.mp4](docs/demo.mp4) (a real run, flaky vs fixed code, and the repeated-run proof)

## The six patterns

| # | Flaky pattern | Why it fails | Fix |
|---|---|---|---|
| 1 | Reading the DOM once (`count()`, `textContent()`) and asserting on the value | The UI renders asynchronously; the snapshot is taken too early | Web-first assertions: `await expect(locator).toHaveCount(5)` retry until true |
| 2 | `waitForTimeout(600)` before asserting | A guess. Too short on a slow runner, wasted time on a fast one | Wait for the state: `await expect(status).toHaveText('Saved')` |
| 3 | Asserting on output that depends on the real clock | Passes in the morning, fails in the afternoon (and around midnight, DST, month end) | Control time with `page.clock.setFixedTime()` and test every branch |
| 4 | Calling `waitForResponse()` after the action that triggers the request | If the response is fast it has already arrived, so the wait times out | Create the promise **before** the action, then await it after |
| 5 | Assuming API results come back in a fixed order | Unordered queries return rows in any order | Assert on content (`toContainEqual`), or sort before comparing |
| 6 | Tests sharing server-side data | Each passes alone; in parallel they overwrite each other | Unique data per test (here, a per-test owner id) |

## Measured results

Pass rates of the flaky examples from a local run (10 runs each, 4 workers). CI writes the same table to each run's summary.

| Test | Pass rate | After fix |
|---|---|---|
| 1. Instant DOM snapshot | 60% | 100% |
| 2. Hard wait | 40% | 100% |
| 3. Real clock | 0% in the afternoon, 100% in the morning | 100% |
| 4. Response race | 70% | 100% |
| 5. Order assumption | 40% | 100% |
| 6. Shared state (3 tests) | 70 to 80% | 100% |

Fixed suite: **200 of 200 runs passed** (10 tests × 20 repeats, parallel, no retries).

## How I approach a flaky suite for a client

1. **Measure first.** Run the suite with `--repeat-each` and collect pass rates (`npm run flake:detect`). Retries hide flakiness; turn them off while you measure.
2. **Read the trace, not the log.** Playwright traces show the DOM and network at the moment of failure, which usually points straight at one of the patterns above.
3. **Fix the cause, not the symptom.** No added sleeps, no blanket retries, no bumped timeouts.
4. **Prove it.** The fixed test must pass a stress run before it goes back into the main suite.
5. **Keep it fixed.** A CI job that repeats new or changed tests catches flakiness before it merges.

## Run it

```bash
npm ci
npx playwright install chromium
npm test               # fixed suite (starts the demo app automatically)
npm run test:stress    # fixed suite x20
npm run flake:detect   # flaky examples x10 with a pass-rate table
npm run app            # start the demo app on http://localhost:3000
```

The demo app (`app/server.mjs`) has no dependencies. It adds random latency, shuffled API results, server-side state and clock-based UI, which is what real apps do.

## Related

- [playwright-ts-e2e-framework](https://github.com/rajat96689/playwright-ts-e2e-framework): full UI + API framework with Allure and CI.
- [cypress-to-playwright-migration](https://github.com/rajat96689/cypress-to-playwright-migration): the same suite in Cypress and Playwright, with a migration guide.

## About

Built by **Rajat Gupta**, Senior SDET (7 years). I help teams fix flaky suites, set up Playwright, migrate from Cypress or Selenium and wire tests into CI/CD. Available for freelance work.
