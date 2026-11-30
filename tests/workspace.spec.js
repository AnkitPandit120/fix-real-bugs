import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';
import { loadLesson } from '../bin/catalog.mjs';

const launch = promisify(execFile);
const cli = fileURLToPath(new URL('../bin/lesson.mjs', import.meta.url));
const modules = fileURLToPath(new URL('../node_modules/', import.meta.url));

for (const id of ['json-array-diff', 'percentage-layout']) {
  test('the exported workspace for ' + id + ' detects the failure and accepts a fix', async () => {
    const sandbox = await mkdtemp(join(tmpdir(), 'fix-real-bugs-test-'));
    const { reference, extension } = await loadLesson(id);
    const env = { ...process.env, FIX_REAL_BUGS_WORKSPACE: sandbox };
    const command = (action) => launch(process.execPath, [cli, action, id], { env });
    try {
      await symlink(modules, join(sandbox, 'node_modules'), 'junction');
      const starter = join(sandbox, id, 'solution.' + extension);
      await command('prepare');
      const original = await readFile(starter, 'utf8');
      expect(original).not.toEqual(reference);
      const failure = await command('check').catch((error) => ({ code: error.code, stdout: error.stdout }));
      expect(failure.code).toBe(1);
      expect(failure.stdout).toContain('Observed');
      await writeFile(starter, reference);
      await command('prepare');
      expect(await readFile(starter, 'utf8')).toBe(reference);
      const success = await command('check');
      expect(success.stdout).toContain('1 passed');
    } finally { await rm(sandbox, { recursive: true, force: true }); }
  });
}
