import { test, expect } from '@playwright/test';

// FIX: wait for the state you need, not for a fixed amount of time.
test('settings save shows confirmation', async ({ page }) => {
  await page.goto('/settings');
  await page.locator('#name').fill('Rajat');
  await page.locator('#save').click();
  await expect(page.locator('#status')).toHaveText('Saved');
});
