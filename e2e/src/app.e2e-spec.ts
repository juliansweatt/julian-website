import { expect, test } from '@playwright/test';

test('opens the résumé from home', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/home$/);
  if (isMobile) {
    await page.getByRole('button', { name: 'Navigation dropdown menu' }).click();
    await page.getByRole('menuitem', { name: /Résumé/ }).click();
  } else {
    await page.getByRole('button', { name: 'Résumé' }).click();
  }
  await expect(page).toHaveURL(/\/resume$/);
  await expect(page.locator('.mainCard > mat-card-title').first()).toHaveText('Employment');
});
