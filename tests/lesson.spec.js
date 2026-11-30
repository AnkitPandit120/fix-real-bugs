import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { startSite } from '../bin/dev.mjs';

let site;
test.beforeAll(async () => { site = await startSite(); });
test.afterAll(async () => { await site?.close(); });

test('opens the catalog and solves the first historical lesson', async ({ page }) => {
  await page.goto(site.origin);
  await expect(page.getByRole('heading', { name: 'Learn by fixing real bugs.' })).toBeVisible();
  await page.getByRole('link', { name: 'Try the first bug' }).click();
  await expect(page.getByRole('heading', { name: 'Find the changed array item' })).toBeVisible();
  const run = page.getByRole('button', { name: 'Run checks' });
  await run.click();
  await expect(page.getByTestId('result-summary')).toHaveText('2 of 6 checks passed');
  await expect(page.getByText('Reports a changed second item as items[1]')).toBeVisible();
  const reference = await readFile(new URL('../site/lessons/json-array-diff/reference.js', import.meta.url), 'utf8');
  await page.getByRole('textbox', { name: 'Code editor' }).fill(reference);
  await run.click();
  await expect(page.getByTestId('result-summary')).toHaveText('6 of 6 checks passed');
  await expect(page.getByRole('link', { name: 'Read the upstream change' })).toHaveAttribute('href', 'https://github.com/simonw/tools/pull/169');
  await page.getByRole('link', { name: 'All exercises' }).click();
  await expect(page.getByText('1 of 1 completed')).toBeVisible();
});
