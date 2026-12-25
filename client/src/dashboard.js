import { formatMoney } from './format.js';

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

// What Penny says about the chosen week. `summary` is undefined while loading.
export function getPennyLine(summary, format = formatMoney) {
  if (!summary) return 'Let me count the coins…';
  if (summary.meetingCount === 0) return 'No finished meetings this week. My jar is empty!';
  if (summary.potentialSaving > 0) {
    return `${format(summary.potentialSaving)} of this week could have been a written update.`;
  }
  return 'Nothing this week looks like it could have been a written update. Nice!';
}
