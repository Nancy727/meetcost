const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// 2925 becomes ₹2,925.00
export function formatMoney(amount) {
  return rupees.format(amount);
}

const DAY_FORMAT = { day: 'numeric', month: 'short', year: 'numeric' };
const plainDay = new Intl.DateTimeFormat('en-IN', { ...DAY_FORMAT, timeZone: 'UTC' });
const dayInIndia = new Intl.DateTimeFormat('en-IN', { ...DAY_FORMAT, timeZone: 'Asia/Kolkata' });

// 2026-12-21 becomes 21 Dec 2026
export function formatDay(dateText) {
  return plainDay.format(new Date(dateText));
}

// The day in India, so it agrees with the week the server counts the meeting in.
export function formatMeetingDate(timestamp) {
  return dayInIndia.format(new Date(timestamp));
}

// 75 becomes 1 h 15 min
export function formatDuration(minutes) {
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// 7.5 becomes 7.5 hours
export function formatHours(hours) {
  return `${hours.toLocaleString('en-IN')} ${hours === 1 ? 'hour' : 'hours'}`;
}

// 309000 milliseconds becomes 0:05:09
export function formatElapsed(ms) {
  const seconds = Math.floor(ms / 1000);
  const twoDigits = (number) => String(number).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  return `${hours}:${twoDigits(Math.floor(seconds / 60) % 60)}:${twoDigits(seconds % 60)}`;
}

// 7 people: 2 Interns, 4 SDEs, 1 Manager
export function formatPeople(attendees) {
  const total = attendees.reduce((sum, { count }) => sum + count, 0);
  const roles = attendees.map(({ role, count }) => `${count} ${role}${count === 1 ? '' : 's'}`);
  return `${total} ${total === 1 ? 'person' : 'people'}: ${roles.join(', ')}`;
}
