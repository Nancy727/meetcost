const {
  calculateCost,
  calculateRating,
  isAsyncFriendly,
  calculatePotentialSaving,
} = require('../services/meetingCalculations');

// The example group from docs/SPEC.md: 3900 per hour in total.
const attendees = [
  { role: 'Intern', count: 2, hourlyRate: 150 },
  { role: 'SDE', count: 4, hourlyRate: 600 },
  { role: 'Manager', count: 1, hourlyRate: 1200 },
];

const decisions = ['Ship on Friday'];
const ownedAction = { text: 'Write the release notes', owner: 'Asha' };

describe('calculateCost', () => {
  test('costs 2925 for the 45-minute example', () => {
    expect(calculateCost(attendees, 45)).toBe(2925);
  });

  test('rounds to 2 decimal places', () => {
    const onePerson = [{ role: 'Intern', count: 1, hourlyRate: 100 }];
    expect(calculateCost(onePerson, 10)).toBe(16.67);
  });
});

describe('calculateRating', () => {
  test('is high with a decision and an owned action item', () => {
    expect(calculateRating(decisions, [ownedAction])).toBe('high');
  });

  test('is medium with only a decision', () => {
    expect(calculateRating(decisions, [])).toBe('medium');
  });

  test('is medium with only an owned action item', () => {
    expect(calculateRating([], [ownedAction])).toBe('medium');
  });

  test('is low with neither', () => {
    expect(calculateRating([], [])).toBe('low');
  });

  test.each([
    ['missing', undefined],
    ['empty', ''],
    ['only spaces', '   '],
  ])('does not count an action item whose owner is %s', (_label, owner) => {
    const unownedAction = { text: 'Write the release notes', owner };
    expect(calculateRating([], [unownedAction])).toBe('low');
    expect(calculateRating(decisions, [unownedAction])).toBe('medium');
  });
});

describe('isAsyncFriendly', () => {
  test.each(['status-update', 'information'])('is true for %s with no decisions', (purpose) => {
    expect(isAsyncFriendly(purpose, [])).toBe(true);
  });

  test('is false for a status update with a decision', () => {
    expect(isAsyncFriendly('status-update', decisions)).toBe(false);
  });

  test('is false for planning', () => {
    expect(isAsyncFriendly('planning', [])).toBe(false);
  });
});

describe('calculatePotentialSaving', () => {
  const statusUpdate = { attendees, minutes: 45, purpose: 'status-update', decisions: [] };

  test('saves 2275 for the 45-minute example as a status update', () => {
    expect(calculatePotentialSaving(statusUpdate)).toBe(2275);
  });

  test('saves 0 for a 5-minute status update', () => {
    expect(calculatePotentialSaving({ ...statusUpdate, minutes: 5 })).toBe(0);
  });

  test('saves 0 for a status update with a decision', () => {
    expect(calculatePotentialSaving({ ...statusUpdate, decisions })).toBe(0);
  });

  test('saves 0 for planning', () => {
    expect(calculatePotentialSaving({ ...statusUpdate, purpose: 'planning' })).toBe(0);
  });
});
test('rounds the saving only once, at the end', () => {
  const onePerson = [{ role: 'Intern', count: 1, hourlyRate: 100 }];
  const saving = calculatePotentialSaving({
    attendees: onePerson,
    minutes: 11,
    purpose: 'status-update',
    decisions: [],
  });
  expect(saving).toBe(1.67);
});