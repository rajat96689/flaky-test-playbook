import { test, expect } from '@playwright/test';

// FLAKY: starts listening for the response after navigation finished.
// If the page already fetched the data, the response is gone and this waits until timeout.
test('report loads', async ({ page }) => {
  await page.goto('/report');
  const response = await page.waitForResponse('**/api/report');
  expect(response.status()).toBe(200);
});
