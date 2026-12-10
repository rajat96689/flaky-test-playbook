import { test, expect } from '@playwright/test';

// FLAKY: every test writes to the same server-side list.
// Each passes alone; run them in parallel and they clobber each other.
test('adds a todo', async ({ request }) => {
  await request.delete('/api/todos');
  await request.post('/api/todos', { data: { title: 'Write tests' } });
  expect(await (await request.get('/api/todos')).json()).toEqual(['Write tests']);
});

test('adds two todos', async ({ request }) => {
  await request.delete('/api/todos');
  await request.post('/api/todos', { data: { title: 'Plan' } });
  await request.post('/api/todos', { data: { title: 'Ship' } });
  expect(await (await request.get('/api/todos')).json()).toEqual(['Plan', 'Ship']);
});

test('starts empty after clearing', async ({ request }) => {
  await request.delete('/api/todos');
  expect(await (await request.get('/api/todos')).json()).toEqual([]);
});
