import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { formatMoney } from '../src/format.js';
import { createForm, estimateCost, toFormErrors, toRequestBody } from '../src/meetingForm.js';

function formWithCounts(intern, sde, manager) {
  const form = createForm();
  [intern, sde, manager].forEach((count, row) => {
    form.attendees[row].count = count;
  });
  return form;
}

describe('toRequestBody', () => {
  test('sends numbers, and only the roles with people', () => {
    const body = toRequestBody(formWithCounts('0', '4', ''), 'live');
    assert.deepEqual(body.attendees, [{ role: 'SDE', count: 4, hourlyRate: 600 }]);
  });

  test('sends the start time with a timezone', () => {
    const form = { ...createForm(), startedAt: '2026-12-22T10:00', durationMinutes: '45' };
    const body = toRequestBody(form, 'past');
    assert.equal(body.startedAt, new Date(2026, 11, 22, 10, 0).toISOString());
    assert.equal(body.durationMinutes, 45);
  });

  test('sends empty inputs as null, not 0', () => {
    const form = formWithCounts('1', '0', '0');
    form.attendees[0].hourlyRate = '';
    const body = toRequestBody(form, 'past');
    assert.equal(body.attendees[0].hourlyRate, null);
    assert.equal(body.durationMinutes, null);
    assert.equal(body.startedAt, null);
  });

  test('leaves the past-only fields out of a live meeting', () => {
    assert.deepEqual(Object.keys(toRequestBody(createForm(), 'live')), [
      'title',
      'department',
      'purpose',
      'attendees',
    ]);
  });
});

describe('toFormErrors', () => {
  test('puts an error on the right role when an earlier role was not sent', () => {
    const fields = { 'attendees.0.count': 'A', 'attendees.1.hourlyRate': 'B', title: 'C' };
    assert.deepEqual(toFormErrors(fields, formWithCounts('0', '4', '1')), {
      'attendees.1.count': 'A',
      'attendees.2.hourlyRate': 'B',
      title: 'C',
    });
  });

  test('keeps the message for having no attendees', () => {
    const fields = { attendees: 'Add at least one attendee' };
    assert.deepEqual(toFormErrors(fields, createForm()), fields);
  });
});

describe('estimateCost', () => {
  test('is 2925 for the 45-minute example', () => {
    const form = { ...formWithCounts('2', '4', '1'), durationMinutes: '45' };
    assert.deepEqual(estimateCost(form), { perHour: 3900, perMinute: 65, total: 2925 });
  });

  test('has no total without a duration, and ignores unfinished rows', () => {
    const form = formWithCounts('', '1', '-1');
    assert.deepEqual(estimateCost(form), { perHour: 600, perMinute: 10, total: null });
  });
});

test('formatMoney uses the Indian format', () => {
  assert.equal(formatMoney(2925), '₹2,925.00');
  assert.equal(formatMoney(150000), '₹1,50,000.00');
});
