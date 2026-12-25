# HOSE order entry testing

[![Tests](https://github.com/danhthevodanh/hose-order-entry-testing/actions/workflows/tests.yml/badge.svg)](https://github.com/danhthevodanh/hose-order-entry-testing/actions/workflows/tests.yml)

A software testing (QC) project. The app under test is a small web page and REST API for placing stock orders. The
tests check it against the trading rules of the Ho Chi Minh Stock Exchange (HOSE): price band, tick size and lot size.

![The order entry page](docs/images/app.png)

## Test cycles

| Cycle | Build | Passed | Failed | What happened |
|---|---|---|---|---|
| [1](docs/test-report-cycle-1.md) | v1.0 | 25 | 6 | 5 defects found and logged as [issues](https://github.com/danhthevodanh/hose-order-entry-testing/issues?q=label%3Abug) |
| [2](docs/test-report-cycle-2.md) | v1.1 | 31 | 0 | All 5 fixes re-tested, all 31 cases run again as regression |

| Defect | Severity | Found by |
|---|---|---|
| [#1 Cancelling the same buy order twice adds money to buying power](https://github.com/danhthevodanh/hose-order-entry-testing/issues/1) | Critical | TC-20 |
| [#2 The same shares can be sold twice](https://github.com/danhthevodanh/hose-order-entry-testing/issues/2) | High | TC-17 |
| [#3 An order at the ceiling price is rejected](https://github.com/danhthevodanh/hose-order-entry-testing/issues/3) | High | TC-03 |
| [#4 Tick size is taken from the reference price instead of the order price](https://github.com/danhthevodanh/hose-order-entry-testing/issues/4) | High | TC-08, TC-09 |
| [#5 Old error message stays on screen after the next order succeeds](https://github.com/danhthevodanh/hose-order-entry-testing/issues/5) | Medium | TC-27 |

**The five defects were planted in v1.0 on purpose**, to practise the full cycle: find, report, fix, re-test. The
stocks and money are fictional, and this is not connected to any exchange or broker. The project was built with AI
assistance (Claude Code).

## Documents

| File | What it is |
|---|---|
| [docs/requirements.md](docs/requirements.md) | 9 requirements with their source, questions for the Business Analyst, what is out of scope |
| [docs/test-cases.csv](docs/test-cases.csv) | 31 test cases with precondition, steps, expected result and priority. Opens in Excel |
| [docs/smoke-checklist.md](docs/smoke-checklist.md) | 7 checks to do by hand on a new build |
| [Bug report template](.github/ISSUE_TEMPLATE/bug_report.md) | Used for every issue |

23 cases test the REST API and 8 test the page in a browser. The techniques used are boundary values, equivalence
classes, negative tests and state changes (pending, cancelled).

One example of why boundaries matter: the tick is 50 VND below a price of 50,000 and 100 VND from there up. A stock
with a reference price of 49,500 can trade on both sides of that line on the same day. TC-07 tests a wrong tick inside
each range and passes on v1.0. Only TC-09, which crosses the line, finds the defect.

## Run it

Needs Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm start            # the app, at http://127.0.0.1:3000
npm test             # all 31 cases
npm run test:smoke   # the 5 most important cases
npm run report       # turn the last full run into a report
```

`npm run report` stops with an error if a written test case has no test, or a test has no written case. To see cycle 1
fail, run `git checkout v1.0` and then `npm test`.

GitHub Actions runs all cases on every push and pull request, and keeps the Playwright report with screenshots and
traces of any failure.

## Limits

- Only Chromium is tested.
- The app keeps one account in memory, so tests run one at a time.
- The rounding of ceiling and floor prices is an assumption, recorded as question Q1 in the requirements.

## License

MIT
