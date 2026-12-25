// Plain-text receipt lines for the Copy Summary button. Amounts use the chosen
// display currency.
import { formatCurrency } from './currency.js';
import { formatDuration } from './format.js';

export function countAttendees(attendees = []) {
  return attendees.reduce((sum, { count }) => sum + (Number(count) || 0), 0);
}

export function buildReceiptSummary(meeting, currency = 'INR') {
  const minutes = meeting.durationMinutes;
  const total = meeting.totalCost ?? 0;
  const perMinute = minutes > 0 ? total / minutes : 0;
  const lines = [
    'MeetCost — Meeting Receipt',
    `Meeting: ${meeting.title}`,
    `Department: ${meeting.department}`,
    `Duration: ${formatDuration(minutes)}`,
    `Attendees: ${countAttendees(meeting.attendees)}`,
    `Burn rate: ${formatCurrency(perMinute, currency)} per minute`,
    `Total cost: ${formatCurrency(total, currency)}`,
  ];
  if (meeting.potentialSaving > 0) {
    lines.push(`Could have saved: ${formatCurrency(meeting.potentialSaving, currency)}`);
  }
  lines.push('— Made with MeetCost');
  return lines.join('\n');
}
