import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getPennyLine, getWeekEnd, shiftWeek } from '../src/dashboard.js';
import { formatDay, formatDuration, formatHours, formatMeetingDate } from '../src/format.js';
import { startRequest } from '../src/request.js';

describe('weeks', () => {
  test('move across a month and a year', () => {
    assert.equal(shiftWeek('2026-12-28', 1), '2027-01-04');
    assert.equal(shiftWeek('2027-01-04', -1), '2026-12-28');
    assert.equal(shiftWeek('2026-03-02', -1), '2026-02-23');
  });

  test('end on the Sunday', () => {
    assert.equal(getWeekEnd('2026-12-28'), '2027-01-03');
  });
});

describe('dates', () => {
  test('formatDay shows the day as written', () => {
    assert.equal(formatDay('2026-12-21'), '21 Dec 2026');
  });

  test('formatMeetingDate uses the day in India', () => {
    // 00:30 on Monday in India is still Sunday in UTC.
    assert.equal(formatMeetingDate('2026-12-20T19:00:00.000Z'), '21 Dec 2026');
  });
});

test('formatDuration shows hours and whole minutes', () => {
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(60), '1 h');
  assert.equal(formatDuration(75), '1 h 15 min');
  assert.equal(formatDuration(12.34), '12 min');
  assert.equal(formatDuration(59.7), '1 h');
});

test('formatHours uses the singular only for 1', () => {
  assert.equal(formatHours(0), '0 hours');
  assert.equal(formatHours(1), '1 hour');
  assert.equal(formatHours(7.25), '7.25 hours');
});

describe('startRequest', () => {
  // A request whose reply is sent by hand, to control when it arrives.
  function start() {
    const reply = Promise.withResolvers();
    const events = [];
    const cancel = startRequest(
      () => reply.promise,
      (data) => events.push(['done', data]),
      (error) => events.push(['error', error])
    );
    return { reply, events, cancel };
  }

  // Resolves after the callbacks of every settled promise have run.
  const settle = () => new Promise((resolve) => setImmediate(resolve));

  test('passes on the reply or the failure', async () => {
    const good = start();
    const bad = start();
    good.reply.resolve('data');
    bad.reply.reject('failure');
    await settle();

    assert.deepEqual(good.events, [['done', 'data']]);
    assert.deepEqual(bad.events, [['error', 'failure']]);
  });

  test('ignores a slow reply and a slow failure after cancelling', async () => {
    const good = start();
    const bad = start();
    good.cancel();
    bad.cancel();
    good.reply.resolve('data');
    bad.reply.reject('failure');
    await settle();

    assert.deepEqual(good.events, []);
    assert.deepEqual(bad.events, []);
  });
});

describe('getPennyLine', () => {
  test('says how much could have been a written update', () => {
    const line = getPennyLine({ meetingCount: 3, potentialSaving: 2275 });
    assert.match(line, /^₹2,275\.00 of this week/);
  });

  test('has a line for loading, an empty week and no savings', () => {
    assert.match(getPennyLine(undefined), /count/);
    assert.match(getPennyLine({ meetingCount: 0, potentialSaving: 0 }), /empty/);
    assert.match(getPennyLine({ meetingCount: 2, potentialSaving: 0 }), /Nice/);
  });
});
