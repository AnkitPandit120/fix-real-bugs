import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from './catalog.mjs';
import { runExercise } from '../site/runner.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const workspaces = resolve(root, process.env.FIX_REAL_BUGS_WORKSPACE ?? 'workspace');
const require = createRequire(import.meta.url);
const display = (path) => relative(root, path);
const [command, id, ...extra] = process.argv.slice(2);

async function prepare(record) {
  const { lesson, starter, extension, license } = record;
  const folder = join(workspaces, lesson.id);
  if (await exists(folder)) {
    console.log('Already prepared at ' + display(folder) + '. Your edits are saved.');
    return;
  }
  await mkdir(workspaces, { recursive: true });
  const sandbox = await readFile(new URL('../site/sandbox.html', import.meta.url), 'utf8');
  const sourceName = 'solution.' + extension;
  const input = { title: lesson.title, mode: lesson.mode, fixture: lesson.fixture, checks: lesson.checks };
  const requirements = 'Run this from the workspace or an existing Playwright project with Chromium installed.';
  const readme = [
    '# ' + lesson.title, '', lesson.context, '', '## Task', '', lesson.task, '',
    'Edit `' + sourceName + '` and run this from the Fix Real Bugs project root:', '',
    '\x60\x60\x60sh', 'npm run check -- ' + lesson.id, '\x60\x60\x60', '',
    requirements, '', 'Two optional hints are available in the browser lesson.',
    '', 'Based on ' + lesson.source.repo + '. The reference and original fix are available on the public lesson page after it passes.', '',
  ].join('\n');

  const test = `import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// A self-contained regression test for the editable file beside it.
// The expected values come from the exercise manifest.
const lesson = ${JSON.stringify(input, null, 2)};
const sandbox = ${JSON.stringify(sandbox)};
const runner = ${JSON.stringify(runExercise.toString())};

test(lesson.title, async ({ page }) => {
  const code = await readFile(new URL(${JSON.stringify('./' + sourceName)}, import.meta.url), 'utf8');
  await page.setContent('<!doctype html><html><body></body></html>');
  const result = await page.evaluate(({ lesson, code, sandbox, runner }) => {
    const run = new Function('return (' + runner + ');')();
    return run(lesson, code, { sandbox });
  }, { lesson, code, sandbox, runner });
  expect(result.error, 'The runner should return observations').toBeUndefined();
  expect(result.results).toHaveLength(lesson.checks.length);
  for (const row of result.results) {
    await test.step(row.label, () => {
      expect.soft(row.passed, 'Expected ' + row.expected + ' | Observed ' + row.actual).toBe(true);
    });
  }
});
`;

  const temp = await mkdtemp(join(workspaces, '.prepare-'));
  try {
    await Promise.all(Object.entries({
      [sourceName]: starter, 'regression.spec.mjs': test, 'README.md': readme,
      'UPSTREAM-LICENSE.txt': license,
      'playwright.config.mjs': "export default { testDir: '.', use: { browserName: 'chromium' } };\n",
    }).map(([name, content]) => writeFile(join(temp, name), content, { flag: 'wx' })));
    await rename(temp, folder);
  } finally { await rm(temp, { recursive: true, force: true }); }
  console.log('Edit ' + display(join(folder, sourceName)));
  console.log('Run npm run check -- ' + lesson.id);
}

async function exists(path) {
  try { await stat(path); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

async function check(lesson) {
  const config = join(workspaces, lesson.id, 'playwright.config.mjs');
  if (!await exists(config)) throw new Error('Prepare the workshop first with npm run lesson -- ' + lesson.id);
  const cli = join(dirname(require.resolve('@playwright/test/package.json')), 'cli.js');
  const status = await new Promise((done, reject) => {
    const child = spawn(process.execPath, [cli, 'test', '--config', config], { cwd: root, stdio: 'inherit' });
    child.once('error', reject);
    child.once('close', (code) => done(code ?? 2));
  });
  if (status === 0) console.log('Original fix: ' + lesson.source.url);
  return status;
}

try {
  if (!id || extra.length || !['prepare', 'check'].includes(command)) {
    throw new Error('Use npm run lesson -- <id> or npm run check -- <id>.');
  }
  const entry = (await loadCatalog()).find(({ lesson }) => lesson.id === id);
  if (!entry) throw new Error('Use an ID from site/lessons/catalog.json.');
  if (command === 'prepare') await prepare(entry);
  else process.exitCode = await check(entry.lesson);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
