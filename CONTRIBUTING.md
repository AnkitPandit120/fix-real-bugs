# Add a lesson

Choose a short functional bug from a merged open-source change. A good exercise has a clear symptom, a small amount of code to inspect, and a fix that can be checked in a clean setup.

1. Confirm both original Git revisions and the license. Keep upstream notices in the extracted code, and add the applicable text under `licenses/`.
2. Copy an existing lesson folder under `site/lessons/`. Use a unique kebab-case ID. Add that ID to `site/lessons/catalog.json`.
3. In `lesson.json`, state what the learner should observe and change. Include two progressive hints, the source repository and original PR, the full before and after hashes, the upstream path, the license filename, and a note explaining what you extracted or adapted.
4. Supply `starter.js` and `reference.js` with a `solve(input)` function, or two CSS files and a small HTML fixture. Keep the first check specific to the reported defect and include a control that passes on both versions. Put the observed inputs and expected outputs in the manifest.
5. Run the verification below from a clean checkout. Confirm that the starter produces the intended mismatch and still passes the control. Confirm the reference passes every check and that the original fix is reachable after success.

```sh
npm ci
npx playwright install chromium
npm test
npm run proof -- your-lesson-id
```

The proof folder holds the generated browser test, a report, and before-and-after screenshots. Include the original PR and a short account of what you verified when contributing a lesson. Use the [Fix Real Bugs skill](skills/fix-real-bugs/SKILL.md) for guided authoring or to get a hint while solving a lesson.
