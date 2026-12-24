const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// 2925 becomes ₹2,925.00
export function formatMoney(amount) {
  return rupees.format(amount);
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
