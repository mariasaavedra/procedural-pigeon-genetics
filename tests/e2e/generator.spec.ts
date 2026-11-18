import { test, expect } from '@playwright/test';
test('loads model, changes alleles and reproduces a seed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Blue bar' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save PNG' })).toBeEnabled();
  await page.getByLabel('Spread allele 1').selectOption('1');
  await expect(page.getByRole('heading', { name: 'Black', exact: true })).toBeVisible();
  await page.getByLabel('Seed', { exact: true }).fill('42');
  await page.getByRole('button', { name: 'Generate', exact: true }).click();
  const name = await page.locator('h1').innerText();
  await page.getByRole('button', { name: 'Wild type' }).click();
  await page.getByRole('button', { name: 'Generate', exact: true }).click();
  await expect(page.locator('h1')).toHaveText(name);
});
