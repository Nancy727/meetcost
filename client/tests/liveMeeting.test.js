import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { formatElapsed, formatPeople } from '../src/format.js';
import {
  getElapsedMs,
  getPerMinute,
  getRunningCost,
  isOverLimit,
  toEndRequest,
} from '../src/liveMeeting.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const startedAt = '2026-12-22T10:00:00.000Z';
const start = Date.parse(startedAt);

const attendees = [
  { role: 'Intern', count: 2, hourlyRate: 150 },
  { role: 'SDE', count: 4, hourlyRate: 600 },
  { role: 'Manager', count: 1, hourlyRate: 1200 },
];

describe('running cost', () => {
  test('is 2925 for the 45-minute example', () => {
    const perMinute = getPerMinute(attendees);
    const elapsedMs = getElapsedMs(startedAt, start + 45 * MINUTE);
    assert.equal(perMinute, 65);
    assert.equal(getRunningCost(perMinute, elapsedMs), 2925);
  });

  test('counts part of a minute', () => {
    assert.equal(getRunningCost(65, 1.5 * MINUTE), 97.5);
  });
});

test('getElapsedMs is 0 when the start is in the future', () => {
  assert.equal(getElapsedMs(startedAt, start - MINUTE), 0);
});

test('isOverLimit is true only above 480 minutes', () => {
  assert.equal(isOverLimit(480 * MINUTE), false);
  assert.equal(isOverLimit(480 * MINUTE + 1), true);
});

describe('toEndRequest', () => {
  const outcomes = {
    decisions: ['Ship on Friday'],
    actionItems: [{ text: 'Write the notes', owner: 'Asha' }],
  };

  test('sends the duration as a number', () => {
    assert.deepEqual(toEndRequest({ ...outcomes, durationMinutes: '45' }), {
      ...outcomes,
      durationMinutes: 45,
    });
  });

  test('leaves out a blank duration, but not 0', () => {
    assert.deepEqual(toEndRequest({ ...outcomes, durationMinutes: '' }), outcomes);
    // The server rejects 0, so it must not be treated as blank.
    assert.equal(toEndRequest({ ...outcomes, durationMinutes: '0' }).durationMinutes, 0);
  });
});

test('formatElapsed shows hours, minutes and whole seconds', () => {
  assert.equal(formatElapsed(0), '0:00:00');
  assert.equal(formatElapsed(5 * MINUTE + 9999), '0:05:09');
  assert.equal(formatElapsed(HOUR - 1), '0:59:59');
  assert.equal(formatElapsed(100 * HOUR), '100:00:00');
});

test('formatPeople counts everyone and each role', () => {
  assert.equal(formatPeople(attendees), '7 people: 2 Interns, 4 SDEs, 1 Manager');
  assert.equal(formatPeople([{ role: 'SDE', count: 1, hourlyRate: 600 }]), '1 person: 1 SDE');
});
