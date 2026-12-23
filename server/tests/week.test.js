const { getWeek } = require('../services/week');

describe('getWeek', () => {
  test.each([
    ['a Monday', '2026-12-14'],
    ['a Wednesday', '2026-12-16'],
    ['a Sunday', '2026-12-20'],
  ])('finds the Monday to Sunday week from %s', (_label, weekOf) => {
    expect(getWeek(weekOf)).toEqual({
      weekStart: '2026-12-14',
      weekEnd: '2026-12-20',
      start: new Date('2026-12-14T00:00:00+05:30'),
      end: new Date('2026-12-21T00:00:00+05:30'),
    });
  });

  test('handles a week that crosses the year end', () => {
    expect(getWeek('2027-01-01')).toMatchObject({
      weekStart: '2026-12-28',
      weekEnd: '2027-01-03',
    });
  });

  describe('without a date', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    test('is still the old week just before Monday midnight in India', () => {
      jest.setSystemTime(new Date('2026-12-20T23:59:59+05:30'));
      expect(getWeek().weekStart).toBe('2026-12-14');
    });

    test('is the new week from Monday midnight in India, while UTC is still on Sunday', () => {
      jest.setSystemTime(new Date('2026-12-21T00:00:00+05:30'));
      expect(getWeek().weekStart).toBe('2026-12-21');
    });
  });
});
