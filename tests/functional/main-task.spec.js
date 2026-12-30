import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function tabTo(page, locator) {
  for (let i = 0; i < 100; i += 1) {
    if (await locator.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('not reachable by keyboard');
}
test.beforeEach(({ page }) => page.route('https://openrouter.ai/**', (r) => r.fulfill({ json: { data: [] }, headers: { 'access-control-allow-origin': '*' } }))); // tabbing may pass the assistant
const press = async (page, locator) => {
  await tabTo(page, locator);
  await page.keyboard.press('Enter');
};
const raw = (page) => page.evaluate(() => new Promise((resolve) => {
  const open = indexedDB.open('referral-ledger');
  open.onsuccess = () => {
    const all = open.result.transaction('kv').objectStore('kv').getAll();
    all.onsuccess = () => resolve(JSON.stringify(all.result));
  };
}));

test('add a person, ask, hit the guard, then delete them without a trace, by keyboard', async ({ page }, info) => {
  await page.clock.install({ time: new Date(2027, 0, 4, 9, 0, 0) });
  await page.goto('./#/');
  await press(page, page.getByRole('button', { name: 'Add a person' }));
  await tabTo(page, page.getByLabel('Name', { exact: true }));
  await page.keyboard.type('Priya Nair');
  await page.keyboard.press('Enter');
  await press(page, page.getByRole('link', { name: 'Priya Nair' }));
  await press(page, page.getByRole('link', { name: 'Log or plan an ask' }));
  await press(page, page.getByRole('button', { name: 'Save', exact: true }));
  await press(page, page.getByRole('link', { name: 'Log or plan an ask' }));
  await press(page, page.getByRole('button', { name: 'Save', exact: true }));
  await expect(page.getByRole('alert')).toContainText('The first free date is 2027-01-11');
  await press(page, page.getByRole('button', { name: 'Ask anyway' }));
  await expect(page.getByRole('heading', { name: 'Priya Nair' })).toBeVisible();
  expect(await raw(page)).toContain('Priya');
  await press(page, page.getByRole('button', { name: 'Delete this person' }));
  await press(page, page.getByRole('dialog').getByRole('button', { name: 'Delete this person' }));
  await expect(page.getByText('0 of your first 20 people.')).toBeVisible();
  expect(await raw(page)).not.toContain('Priya');
  await page.goto('./#/data');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export my data' }).click()]);
  const file = info.outputPath('export.json');
  await download.saveAs(file);
  expect(await readFile(file, 'utf8')).not.toContain('Priya');
});
