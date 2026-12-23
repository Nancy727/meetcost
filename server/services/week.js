// Weeks run Monday to Sunday in Asia/Kolkata, which is always 5:30 ahead of
// UTC (no daylight saving), so a fixed offset is enough.

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function toDateText(date) {
  return date.toISOString().split('T')[0];
}

function todayInIndia() {
  return toDateText(new Date(Date.now() + IST_OFFSET_MS));
}

// weekOf is a valid YYYY-MM-DD date in India; without it, the current week.
// Returns the first and last day as text, and the exact times to search
// between: `start` is included, `end` is not.
function getWeek(weekOf = todayInIndia()) {
  // Treat the India date as midnight UTC, so the UTC methods read it as is.
  const day = new Date(`${weekOf}T00:00:00Z`);
  const daysSinceMonday = (day.getUTCDay() + 6) % 7; // getUTCDay: Sunday is 0
  const monday = day.getTime() - daysSinceMonday * DAY_MS;

  return {
    weekStart: toDateText(new Date(monday)),
    weekEnd: toDateText(new Date(monday + 6 * DAY_MS)),
    start: new Date(monday - IST_OFFSET_MS),
    end: new Date(monday + 7 * DAY_MS - IST_OFFSET_MS),
  };
}

module.exports = { getWeek };
