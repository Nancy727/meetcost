import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createMeeting,
  deleteMeeting,
  endMeeting,
  getMeeting,
  getSummary,
  listMeetings,
} from '../src/api.js';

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

test('getSummary and listMeetings send only the filters that are set', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([]));

  await getSummary({ weekOf: null, department: '' });
  await getSummary({ weekOf: '2026-12-21', department: 'Design' });
  await listMeetings({ department: '' });
  await listMeetings({ department: 'R&D + Ops' });

  assert.deepEqual(
    fetch.mock.calls.map((call) => call.arguments[0]),
    [
      '/api/summary',
      '/api/summary?weekOf=2026-12-21&department=Design',
      '/api/meetings',
      '/api/meetings?department=R%26D+%2B+Ops',
    ]
  );
});

test('filters are sent in older browsers without URLSearchParams.size', async (t) => {
  t.mock.getter(URLSearchParams.prototype, 'size', () => undefined);
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([]));

  await listMeetings({ department: 'Design' });
  assert.equal(fetch.mock.calls[0].arguments[0], '/api/meetings?department=Design');
});

test('deleteMeeting accepts the empty reply of a successful delete', async (t) => {
  const reply = async () => new Response(null, { status: 204 });
  const fetch = t.mock.method(globalThis, 'fetch', reply);

  await deleteMeeting('abc');
  const [path, options] = fetch.mock.calls[0].arguments;
  assert.equal(path, '/api/meetings/abc');
  assert.equal(options.method, 'DELETE');
});

test('deleteMeeting passes on the status when the meeting is already gone', async (t) => {
  const error = { code: 'NOT_FOUND', message: 'Meeting not found' };
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error }, { status: 404 }));

  await assert.rejects(deleteMeeting('abc'), { message: 'Meeting not found', status: 404 });
});
