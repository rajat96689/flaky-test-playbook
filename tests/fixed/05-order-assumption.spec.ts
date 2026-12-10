import { test, expect } from '@playwright/test';

type User = { id: number; name: string; role: string };

// FIX: assert on content, not position. Sort if order matters to the test.
test('users include exactly one admin', async ({ request }) => {
  const users: User[] = await (await request.get('/api/users')).json();
  expect(users).toContainEqual({ id: 1, name: 'Asha', role: 'admin' });
  expect(users.filter((u) => u.role === 'admin')).toHaveLength(1);
  expect(users.map((u) => u.id).sort()).toEqual([1, 2, 3]);
});
