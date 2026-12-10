import { test, expect } from '@playwright/test';

// FIX: register the wait before the action that triggers the request.
test('report loads', async ({ page }) => {
  const responsePromise = page.waitForResponse('**/api/report');
  await page.goto('/report');
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  await expect(page.locator('#out')).toContainText('"rows":42');
});
