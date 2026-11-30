# Add a lesson

Choose a short, ordinary functional bug from a merged open-source PR. Start with a concrete mismatch someone can observe. A useful repro is small enough to understand and contains a separate check that should keep passing after the fix.

Every lesson has a folder in `site/lessons`. Add the ID to `catalog.json`, describe the bug and the expected result in `lesson.json`, then provide the broken starter and a fixed reference. Use two progressive hints. Cite the original URL, before and after Git revisions, and the applicable license. Describe any extraction or adaptation in the source note.

Run the starter and reference using the browser workshop on a fresh checkout. Confirm the intended check fails on the starter and that the reference passes every check. Include the original PR and a short description of what you verified in your pull request.
