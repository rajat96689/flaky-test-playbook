import { test, expect } from '@playwright/test';

// FIX: control time. page.clock makes every branch testable at any hour.
const cases = [
  { time: '2026-01-15T08:00:00', greeting: 'Good morning' },
  { time: '2026-01-15T14:00:00', greeting: 'Good afternoon' },
  { time: '2026-01-15T21:00:00', greeting: 'Good evening' },
];

for (const c of cases) {
  test(`greets with "${c.greeting}" at ${c.time.slice(11, 16)}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(c.time));
    await page.goto('/greeting');
    await expect(page.locator('#greeting')).toHaveText(c.greeting);
  });
}
