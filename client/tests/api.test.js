import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMeeting, endMeeting, getMeeting } from '../src/api.js';

test('passes on the status and the server message for each field', async (t) => {
  const fields = { title: 'Title must be 3 to 100 characters' };
  const error = { code: 'VALIDATION_ERROR', message: 'Some fields are invalid', fields };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error }, { status: 400 }));

  const expected = { message: 'Some fields are invalid', fields, status: 400 };
  await assert.rejects(createMeeting({}), expected);
});

test('explains when the server cannot be reached', async (t) => {
  const unreachable = { message: /could not reach the server/, fields: {}, status: undefined };

  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(createMeeting({}), unreachable);

  // What the Vite proxy sends when the server is off.
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 500 }));
  await assert.rejects(createMeeting({}), unreachable);
});

test('getMeeting reads one meeting without a body', async (t) => {
  const meeting = { _id: 'abc' };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(meeting));

  assert.deepEqual(await getMeeting('abc'), meeting);
  const [path, options] = fetch.mock.calls[0].arguments;
  assert.equal(path, '/api/meetings/abc');
  assert.equal(options.method, 'GET');
  assert.equal(options.body, undefined);
});

test('endMeeting sends the outcomes as JSON', async (t) => {
  const outcomes = { decisions: ['Ship on Friday'], actionItems: [], durationMinutes: 45 };
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ _id: 'abc' }));

  assert.deepEqual(await endMeeting('abc', outcomes), { _id: 'abc' });
  const [path, options] = fetch.mock.calls[0].arguments;
  assert.equal(path, '/api/meetings/abc/end');
  assert.equal(options.method, 'PATCH');
  assert.equal(options.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(options.body), outcomes);
});
