import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMeeting } from '../src/api.js';

test('passes on the server message for each field', async (t) => {
  const fields = { title: 'Title must be 3 to 100 characters' };
  const error = { code: 'VALIDATION_ERROR', message: 'Some fields are invalid', fields };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error }, { status: 400 }));

  await assert.rejects(createMeeting({}), { message: 'Some fields are invalid', fields });
});

test('explains when the server cannot be reached', async (t) => {
  const unreachable = { message: /could not reach the server/, fields: {} };

  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(createMeeting({}), unreachable);

  // What the Vite proxy sends when the server is off.
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 500 }));
  await assert.rejects(createMeeting({}), unreachable);
});
