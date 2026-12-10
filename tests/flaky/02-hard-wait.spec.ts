import { test, expect } from '@playwright/test';

// FLAKY: guesses how long the save takes. Too short on a slow run, wasted time on a fast one.
test('settings save shows confirmation', async ({ page }) => {
  await page.goto('/settings');
  await page.locator('#name').fill('Rajat');
  await page.locator('#save').click();
  await page.waitForTimeout(600);
  expect(await page.locator('#status').textContent()).toBe('Saved');
});
