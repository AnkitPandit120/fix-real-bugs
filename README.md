# Fix Real Bugs

Learn by fixing real bugs from open-source history. Read the report, reproduce the failure, edit the actual logic, and run the checks against your fix.

## Try a lesson

Use Node.js 22 or 24. Clone this repository and start the workshop:

```sh
npm ci
npm run dev
```

Open the printed localhost URL. Choose **Find the changed array item**, run the starter, and use the failing results to guide your fix. The upstream PR and reference code open after all checks pass. Your edits and completion stay in your browser.

## Verify the workshop

```sh
npx playwright install chromium
npm test
```

The browser test solves the sample exercise and checks that the starter reproduces the bug. Each exercise links to the original open-source fix and identifies any adaptations. See [Contributing](CONTRIBUTING.md) for how to add a case.

The workshop and its original materials are MIT licensed. Extracted upstream code retains its source license, recorded in each lesson and in [licenses](licenses).
