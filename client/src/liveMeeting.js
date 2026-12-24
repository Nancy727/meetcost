// The Live meeting page's calculations, without React, so they are easy to test.
// The running cost is only for display. The final cost comes from the server.
import { toNumber } from './meetingForm.js';

const MS_PER_MINUTE = 60 * 1000;
const MAX_MINUTES = 480; // The same limit as the server.

// Always worked out from the start time, so a refresh cannot make it wrong.
// `now` is in milliseconds, as Date.now() gives it.
export function getElapsedMs(startedAt, now) {
  return Math.max(0, now - new Date(startedAt).getTime());
}

export function getPerMinute(attendees) {
  const perHour = attendees.reduce((sum, { count, hourlyRate }) => sum + count * hourlyRate, 0);
  return perHour / 60;
}

export function getRunningCost(perMinute, elapsedMs) {
  return (perMinute * elapsedMs) / MS_PER_MINUTE;
}

// Past this, the server needs the real duration.
export function isOverLimit(elapsedMs) {
  return elapsedMs > MAX_MINUTES * MS_PER_MINUTE;
}

// durationMinutes is the input's text. The server checks the values.
export function toEndRequest({ decisions, actionItems, durationMinutes }) {
  const minutes = toNumber(durationMinutes);
  return { decisions, actionItems, ...(minutes !== null && { durationMinutes: minutes }) };
}
