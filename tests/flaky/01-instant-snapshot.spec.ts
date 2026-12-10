import { test, expect } from '@playwright/test';

// FLAKY: reads the DOM once, before the list has rendered.
test('products list has 5 items', async ({ page }) => {
  await page.goto('/products');
  const count = await page.locator('#products li').count(); // snapshot, no waiting
  expect(count).toBe(5);
});
