---
name: fix-real-bugs
description: Tutor a learner through an exercise in the Fix Real Bugs workshop, or author and verify a new lesson based on a real merged open-source functional fix. Use when a user names a workshop lesson, asks for a debugging hint in this library, or wants to contribute a reproducible exercise.
license: MIT
---

# Fix Real Bugs

Find the workshop checkout or its [public repository](https://github.com/AnkitPandit120/fix-real-bugs). The lesson catalog is at `site/lessons/catalog.json`. Each lesson folder has a description, learner starter, reference implementation, and labeled checks.

## Guide a learner

- Open the named `lesson.json`. Use the learner's edits if available. `npm run lesson -- <id>` prepares an editable workspace with no overwrite on retry. `npm run check -- <id>` runs the standalone tests against their current candidate.
- Start with the first meaningful mismatch. Ask what the learner expects the relevant expression to return and point to the smallest file or branch worth inspecting. Give one hint at a time. Reveal the reference or edit the learner's solution only if requested.
- Treat a test infrastructure error separately from a measured failing result. State what the latest check observed. After all checks pass, point to the original change and identify one preserved behavior.

## Author a lesson

- Read [CONTRIBUTING.md](https://github.com/AnkitPandit120/fix-real-bugs/blob/main/CONTRIBUTING.md). Use the original fix, both full commit IDs, and the license. Choose ordinary application behavior and a small extract that retains the faulty logic.
- Write the expected outcome and the first failing check before adding hints. Include a control that passes on both revisions so a startup failure or a constant answer does not qualify as the exercise.
- Use the existing JavaScript or CSS manifest shape. Keep upstream-derived and original teaching material identifiable. Run `npm test` plus `npm run proof -- <id>` to verify the starter and reference. Inspect the mismatch, passing result, and recorded evidence before calling the lesson verified.
