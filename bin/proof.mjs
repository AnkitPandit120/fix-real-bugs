import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { loadCatalog } from './catalog.mjs';
import { startSite } from './dev.mjs';

const run = promisify(execFile);
const require = createRequire(import.meta.url);
const cli = join(dirname(require.resolve('bug-to-test-cli/package.json')), 'bin/bug-to-test.mjs');
const proofRoot = fileURLToPath(new URL('../proof/', import.meta.url));
const requested = process.argv.slice(2);
const catalog = await loadCatalog();
const entries = requested.length
  ? requested.map((id) => catalog.find((entry) => entry.lesson.id === id) ?? null)
  : catalog;
if (entries.includes(null)) throw new Error('Pass a lesson ID from the catalog, or omit IDs to verify every lesson.');
await mkdir(proofRoot, { recursive: true });
const session = await mkdtemp(join(proofRoot, 'run-'));
const before = await startSite();
try {
  const after = await startSite({ reference: true });
  try {
    for (const { lesson } of entries) {
      const folder = join(session, lesson.id);
      await mkdir(folder);
      const recording = join(folder, 'recording.json');
      const expected = join(folder, 'expected.json');
      const spec = join(folder, 'exercise.spec.ts');
      const output = join(folder, 'evidence');
      const steps = [
        { type: 'setViewport', width: 1280, height: 1150 },
        { type: 'navigate', url: before.origin + '/#' + lesson.id },
        { type: 'click', selectors: [['aria/Run checks[role="button"]']] },
      ];
      const summary = lesson.checks.length + ' of ' + lesson.checks.length + ' checks passed';
      await Promise.all([
        writeFile(recording, JSON.stringify({ title: lesson.title, steps }, null, 2) + '\n'),
        writeFile(expected, JSON.stringify({ kind: 'text', locator: { kind: 'testId', value: 'result-summary' },
          value: summary }, null, 2) + '\n'),
        writeFile(join(folder, 'upstream.json'), JSON.stringify(lesson.source, null, 2) + '\n'),
      ]);

      try {
        await run(process.execPath, [cli, 'generate', '--recording', recording, '--expect', expected, '--out', spec]);
        const outcome = await run(process.execPath, [cli, 'verify', '--test', spec, '--before', before.origin,
          '--after', after.origin, '--out-dir', output]);
        console.log(lesson.id + ' — ' + outcome.stdout.trim());
      } catch (error) {
        console.error(lesson.id + ' — ' + (error.stdout || error.stderr || error.message).trim());
        process.exitCode = 1;
      }
    }
  } finally { await after.close(); }
} finally { await before.close(); }
