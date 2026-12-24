// The New meeting form's data and rules, without React, so they are easy to test.
// Inputs hold text, so numbers stay text until the request is built.

export const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'HR', 'Sales', 'Other'];

export const PURPOSES = [
  { value: 'decision', label: 'Make a decision' },
  { value: 'planning', label: 'Planning' },
  { value: 'status-update', label: 'Status update' },
  { value: 'information', label: 'Share information' },
  { value: 'other', label: 'Other' },
];

export function createForm() {
  return {
    title: '',
    department: '',
    purpose: '',
    attendees: [
      { role: 'Intern', count: '0', hourlyRate: '150' },
      { role: 'SDE', count: '0', hourlyRate: '600' },
      { role: 'Manager', count: '0', hourlyRate: '1200' },
    ],
    startedAt: '',
    durationMinutes: '',
    decisions: [],
    actionItems: [],
  };
}

// null for an empty input, because Number('') would be 0.
export function toNumber(text) {
  return text.trim() === '' ? null : Number(text);
}

// An empty count means nobody, the same as 0.
function hasPeople({ count }) {
  return Boolean(toNumber(count));
}

// The input gives a local time; the server needs one with a timezone.
function toTimestamp(localTime) {
  const date = new Date(localTime);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// mode is 'live' or 'past'. The server checks the values.
export function toRequestBody(form, mode) {
  const details = {
    title: form.title,
    department: form.department,
    purpose: form.purpose,
    attendees: form.attendees.filter(hasPeople).map(({ role, count, hourlyRate }) => ({
      role,
      count: toNumber(count),
      hourlyRate: toNumber(hourlyRate),
    })),
  };
  if (mode === 'live') return details;

  return {
    ...details,
    startedAt: toTimestamp(form.startedAt),
    durationMinutes: toNumber(form.durationMinutes),
    decisions: form.decisions,
    actionItems: form.actionItems,
  };
}

// Shown instead of the server's more technical message when the input is empty.
const EMPTY_MESSAGES = {
  startedAt: 'Choose when the meeting started',
  purpose: 'Choose what the meeting is for',
};

// Roles without people are not sent, so the server's attendees.0 may be the
// second role on the page. This changes its numbers back to the page's.
export function toFormErrors(fields, form) {
  const sentRows = form.attendees.flatMap((attendee, row) => (hasPeople(attendee) ? [row] : []));

  return Object.fromEntries(
    Object.entries(fields).map(([key, message]) => [
      key.replace(/^attendees\.(\d+)/, (_match, index) => `attendees.${sentRows[index]}`),
      form[key] === '' ? (EMPTY_MESSAGES[key] ?? message) : message,
    ])
  );
}

// Removes the errors that a change to the form has resolved.
export function clearErrors(errors, isResolved) {
  return Object.fromEntries(Object.entries(errors).filter(([key]) => !isResolved(key)));
}

// Only for display while typing. The real cost always comes from the server.
export function estimateCost(form) {
  const perHour = form.attendees.reduce((sum, { count, hourlyRate }) => {
    const cost = toNumber(count) * toNumber(hourlyRate);
    return cost > 0 ? sum + cost : sum;
  }, 0);
  const minutes = toNumber(form.durationMinutes);

  return {
    perHour,
    perMinute: perHour / 60,
    total: minutes > 0 ? (perHour * minutes) / 60 : null,
  };
}
