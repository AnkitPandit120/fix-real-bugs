import { expect, test } from '@playwright/test';
import { startSite } from '../bin/dev.mjs';
import { loadCatalog } from '../bin/catalog.mjs';

const all = await loadCatalog();
const run = (page) => page.getByRole('button', { name: 'Run checks' });
const summary = (page) => page.getByTestId('result-summary');
const editor = (page) => page.getByRole('textbox', { name: 'Code editor' });
let site;
test.beforeAll(async () => { site = await startSite(); });
test.afterAll(async () => { await site?.close(); });

for (const { lesson, reference } of all) {
  test(lesson.id + ' reproduces the reported failure and accepts the reference', async ({ page }) => {
    await page.goto(site.origin + '/#' + lesson.id);
    await expect(page.getByRole('heading', { name: lesson.title })).toBeVisible();
    await run(page).click();
    await expect(summary(page)).toHaveAttribute('data-state', 'fail');
    const rows = page.locator('.check-results li');
    await expect(rows.first().locator('.pill')).toHaveText('Fail');
    await expect(rows.locator('.pass').first()).toBeVisible();
    if (lesson.mode === 'css') {
      await expect(page.frameLocator('.layout-preview').getByRole('heading', { name: 'Percentage calculator' })).toBeVisible();
    }
    await expect(page.getByRole('link', { name: 'Read the upstream change' })).toBeHidden();
    await editor(page).fill(reference);
    await run(page).click();
    await expect(summary(page)).toHaveText(lesson.checks.length + ' of ' + lesson.checks.length + ' checks passed');
    await expect(page.getByRole('link', { name: 'Read the upstream change' })).toHaveAttribute('href', lesson.source.url);
    await page.getByText('See the reference code', { exact: true }).click();
    await expect(page.locator('.solution pre')).toContainText(reference.trim().split('\n')[0]);
  });
}

test('filters and navigates, persists a draft, and works at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(site.origin);
  await expect(page.getByRole('heading', { name: 'Learn by fixing real bugs.' })).toBeVisible();
  await page.getByRole('button', { name: 'Layout' }).click();
  await expect(page.getByRole('link', { name: 'Fit the form on a phone', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Find the changed array item', exact: true })).toHaveCount(0);
  await page.getByRole('link', { name: 'Fit the form on a phone', exact: true }).click();
  await page.getByText('Hint 1', { exact: true }).click();
  await expect(page.getByText('Look for the flex container', { exact: false })).toBeVisible();
  await editor(page).fill('/* draft */');
  await page.reload();
  await expect(editor(page)).toHaveValue('/* draft */');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await expect(editor(page)).toHaveValue(/Adapted from simonw\/tools/u);
  await run(page).click();
  await expect(summary(page)).toHaveAttribute('data-state', 'fail');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('a syntax error and a stalled attempt can be retried', async ({ page }) => {
  await page.goto(site.origin + '/#json-array-diff');
  await editor(page).fill('function solve( {');
  await run(page).click();
  await expect(summary(page)).toHaveAttribute('data-state', 'error');
  await editor(page).fill('function solve() { while (true) {} }');
  await run(page).click();
  await expect(summary(page)).toContainText('ran for too long');
  await page.getByRole('button', { name: 'Reset code' }).click();
  await run(page).click();
  await expect(summary(page)).toHaveText('2 of 6 checks passed');
});

test('records completion on the catalog', async ({ page }) => {
  await page.goto(site.origin + '/#json-array-diff');
  await editor(page).fill(all.find(({ lesson }) => lesson.id === 'json-array-diff').reference);
  await run(page).click();
  await expect(summary(page)).toHaveText('6 of 6 checks passed');
  await page.getByRole('link', { name: 'All exercises' }).click();
  await expect(page.getByText('1 of 5 completed')).toBeVisible();
});

test('a slow lesson switch removes the previous editor while the next starter loads', async ({ page }) => {
  await page.goto(site.origin + '/#json-array-diff');
  await expect(editor(page)).toBeVisible();
  let release;
  const blocked = new Promise((resolve) => { release = resolve; });
  await page.route('**/lessons/clock-change/starter.js', async (route) => {
    await blocked;
    await route.continue();
  });
  await page.evaluate(() => { location.hash = 'clock-change'; });
  try {
    await expect(page.getByRole('status')).toHaveText('Opening exercise…');
    await expect(run(page)).toHaveCount(0);
  } finally { release(); }
  await expect(page.getByRole('heading', { name: 'Find the right Sunday' })).toBeVisible();
  await run(page).click();
  await expect(summary(page)).toHaveAttribute('data-state', 'fail');
});
