# Fix Real Bugs

Learn by fixing real bugs from open-source history. Reproduce the failure, edit the code, and run the checks against your fix.

## Try a lesson

[Open the live workshop](https://ankitpandit120.github.io/fix-real-bugs/) to work through any exercise in your browser.

Open the workshop, choose **Find the changed array item**, and run the starter. The checks show where the old behavior differs from the expected result. After your edit passes, open the original pull request and compare your approach. The browser remembers your edits and completed exercises.

For a walkthrough of the first exercise, read [Debug a JSON diff with a real open-source regression on DEV](https://dev.to/techsfc/debug-a-json-diff-with-a-real-open-source-regression-5d78).

To run the workshop locally with Node.js 22 or 24:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by the command.

## Five starting exercises

| Exercise | Practice | Upstream fix |
| --- | --- | --- |
| Find the changed array item | Compare arrays by index | [simonw/tools #169](https://github.com/simonw/tools/pull/169) |
| Find the right Sunday | Handle a calendar edge case | [simonw/tools #251](https://github.com/simonw/tools/pull/251) |
| Fit the form on a phone | Fix a narrow-screen flex layout | [simonw/tools #252](https://github.com/simonw/tools/pull/252) |
| Keep plural acronyms together | Refine a slug formatter's word boundaries | [sindresorhus/slugify #69](https://github.com/sindresorhus/slugify/pull/69) |
| Read a negative duration | Parse signed decimals and preserve unit conversion | [vercel/ms #111](https://github.com/vercel/ms/pull/111) |

Each lesson links to the original change and identifies its source revisions and adaptations. It uses an extract of the relevant code so you can work directly on the logic. Its checks cover the reported failure and behavior that should keep working.

## Work in your editor or with a coding agent

From the project root:

```sh
npm ci
npx playwright install chromium
npm run lesson -- json-array-diff
npm run check -- json-array-diff
```

Edit `workspace/json-array-diff/solution.js` and repeat the final command. Preparing an existing workspace preserves your edits. The workspace includes a standalone Playwright regression spec and the upstream license. The test uses the fixture and candidate file beside it, so it can run in an existing Playwright project without the workshop server.

Install the optional [tutor and authoring skill on Skills.sh](https://skills.sh/ankitpandit120/fix-real-bugs/fix-real-bugs) for your coding agents:

```sh
npx skills add AnkitPandit120/fix-real-bugs --skill fix-real-bugs
```

Example prompt: “Use Fix Real Bugs to give me one hint about the first failing JSON diff check.”

## Reproduce the evidence

```sh
npm test
npm run proof                         # all published lessons
npm run proof -- percentage-layout    # one lesson
```

The first command tests the catalog, editor, browser outcomes, and local workspaces. The second uses [Bug to Test](https://github.com/AnkitPandit120/bug-to-test) to run the same generated Playwright spec against a starter instance and a fixed reference instance. It produces a report and screenshots beneath `proof/`. These reports verify the exercises made from source extracts, which are identified in each report's upstream metadata.

`npm run build` produces the static website and bundled source licenses in `dist/`. GitHub Pages publishes it after the browser checks pass.

See [Contributing](CONTRIBUTING.md) to add a case. Fix Real Bugs and its original materials are MIT licensed. Extracted code retains its upstream license, recorded with each lesson and in [licenses](licenses).
