import { test, expect, type APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// FIX: give every test its own data. Each test owns a unique list, so parallel runs can't collide.
const todosFor = (request: APIRequestContext, owner: string) => ({
  add: (title: string) => request.post(`/api/todos?owner=${owner}`, { data: { title } }),
  clear: () => request.delete(`/api/todos?owner=${owner}`),
  list: async () => (await request.get(`/api/todos?owner=${owner}`)).json(),
});

test('adds a todo', async ({ request }) => {
  const todos = todosFor(request, randomUUID());
  await todos.add('Write tests');
  expect(await todos.list()).toEqual(['Write tests']);
});

test('adds two todos', async ({ request }) => {
  const todos = todosFor(request, randomUUID());
  await todos.add('Plan');
  await todos.add('Ship');
  expect(await todos.list()).toEqual(['Plan', 'Ship']);
});

test('starts empty after clearing', async ({ request }) => {
  const todos = todosFor(request, randomUUID());
  await todos.add('Temp');
  await todos.clear();
  expect(await todos.list()).toEqual([]);
});
