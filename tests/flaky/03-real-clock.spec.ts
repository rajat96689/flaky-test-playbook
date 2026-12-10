import { test, expect } from '@playwright/test';

// FLAKY: depends on what time the CI runner happens to execute it.
test('greets the user', async ({ page }) => {
  await page.goto('/greeting');
  await expect(page.locator('#greeting')).toHaveText('Good morning');
});
