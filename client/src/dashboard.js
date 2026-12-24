// Week dates for the dashboard, as YYYY-MM-DD text. The server decides which
// week it is; this only moves from the Monday it gave.

const DAY_MS = 24 * 60 * 60 * 1000;

// Text without a time is read as UTC, so the local timezone cannot change the day.
function addDays(dateText, days) {
  return new Date(Date.parse(dateText) + days * DAY_MS).toISOString().slice(0, 10);
}

export function shiftWeek(weekStart, weeks) {
  return addDays(weekStart, weeks * 7);
}

export function getWeekEnd(weekStart) {
  return addDays(weekStart, 6);
}
