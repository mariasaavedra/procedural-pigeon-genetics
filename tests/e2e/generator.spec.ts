import { test, expect } from '@playwright/test';

test('loads model, changes alleles and reproduces a seed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Blue bar' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save PNG' })).toBeEnabled();

  await page.getByRole('button', { name: 'Spread allele 1' }).click();
  await expect(page.getByRole('heading', { name: 'Black', exact: true })).toBeVisible();

  await page.getByLabel('Seed', { exact: true }).fill('42');
  await page.getByRole('button', { name: 'Load seed', exact: true }).click();
  const name = await page.locator('h1').innerText();
  await expect(page).toHaveURL(/[?&]seed=42\b/);

  // Wild type toggles on: wild-type bird, empty seed, no seed in the URL.
  const wildTypeButton = page.getByRole('button', { name: 'Wild type' });
  await wildTypeButton.click();
  await expect(wildTypeButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Seed', { exact: true })).toHaveValue('');
  await expect(page).not.toHaveURL(/seed=/);

  // Toggling off restores the seeded bird, its seed and the URL.
  await wildTypeButton.click();
  await expect(page.locator('h1')).toHaveText(name);
  await expect(page.getByLabel('Seed', { exact: true })).toHaveValue('42');
  await expect(page).toHaveURL(/[?&]seed=42\b/);
});

test('opens the specimen from the seed in the URL', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Seed', { exact: true }).fill('42');
  await page.getByRole('button', { name: 'Load seed', exact: true }).click();
  const name = await page.locator('h1').innerText();

  await page.goto('/?seed=42');
  await expect(page.locator('h1')).toHaveText(name);
  await expect(page.getByLabel('Seed', { exact: true })).toHaveValue('42');
});
