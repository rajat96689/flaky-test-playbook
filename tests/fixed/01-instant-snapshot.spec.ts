import { test, expect } from '@playwright/test';

// FIX: web-first assertion retries until the condition is true (or times out).
test('products list has 5 items', async ({ page }) => {
  await page.goto('/products');
  await expect(page.locator('#products li')).toHaveCount(5);
  await expect(page.locator('#products li').first()).toHaveText('Keyboard');
});
