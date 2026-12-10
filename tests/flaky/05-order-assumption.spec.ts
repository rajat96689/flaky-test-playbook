import { test, expect } from '@playwright/test';

// FLAKY: assumes the API returns rows in a fixed order. It doesn't promise that.
test('first user is the admin', async ({ request }) => {
  const users = await (await request.get('/api/users')).json();
  expect(users[0]).toEqual({ id: 1, name: 'Asha', role: 'admin' });
});
