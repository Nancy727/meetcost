// The MeetCost chat helper. It runs fully in the browser and only reads data
// that the page already loads from the server.
import { formatCurrency } from './currency.js';
import { formatDuration } from './format.js';

const TIPS = [
  'Share a written update first. Ask for a meeting only if a decision is needed.',
  'Invite only the people who must decide or act.',
  'Keep a timed agenda and stop at the end time.',
  'Try 15-minute defaults for status updates.',
];

function isToday(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function format(amount, currency) {
  return formatCurrency(amount, currency);
}

function todayAnswer(meetings, currency) {
  const todays = meetings.filter((meeting) => isToday(meeting.startedAt));
  const finished = todays.filter((meeting) => meeting.status === 'completed');
  const live = todays.filter((meeting) => meeting.status === 'live');
  if (todays.length === 0) return 'No meetings on the books for today yet. A fine-looking day.';
  const total = finished.reduce((sum, meeting) => sum + (meeting.totalCost ?? 0), 0);
  const parts = [];
  if (finished.length > 0) {
    parts.push(
      `${finished.length} finished meeting${finished.length === 1 ? '' : 's'} cost ${format(total, currency)} today.`
    );
  }
  if (live.length > 0) {
    parts.push(
      `${live.length} meeting${live.length === 1 ? ' is' : 's are'} live right now: ${live
        .map((meeting) => meeting.title)
        .join(', ')}.`
    );
  }
  return parts.join(' ');
}

function weekAnswer(summary, currency) {
  if (!summary) return 'I could not load this week’s numbers right now.';
  if (summary.meetingCount === 0) {
    return 'No finished meetings this week yet. Your wallet is safe so far.';
  }
  const lines = [
    `${summary.meetingCount} finished meeting${summary.meetingCount === 1 ? '' : 's'} this week cost ${format(summary.totalCost, currency)} in total.`,
    `Average cost: ${format(summary.averageCost, currency)}. Hours spent: ${summary.totalHours}.`,
  ];
  if (summary.potentialSaving > 0) {
    lines.push(
      `${format(summary.potentialSaving, currency)} of that could have been a written update.`
    );
  }
  return lines.join(' ');
}

function tipsAnswer(summary, currency) {
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  const extra =
    summary?.potentialSaving > 0
      ? ` This week ${format(summary.potentialSaving, currency)} could have been an update.`
      : '';
  return `Try this: ${tip}${extra}`;
}

function lastMeetingAnswer(meetings, currency) {
  const last = meetings.find((meeting) => meeting.status === 'completed');
  if (!last) return 'No finished meetings yet. Start one and I will tell you how it went.';
  return `The latest finished meeting was “${last.title}”. It cost ${format(last.totalCost, currency)} for ${formatDuration(last.durationMinutes)}.`;
}

function liveAnswer(meetings) {
  const live = meetings.filter((meeting) => meeting.status === 'live');
  if (live.length === 0) return 'Nothing is live right now. Open a live meeting and I will keep an eye on it.';
  return `Live now: ${live
    .map((meeting) => `“${meeting.title}” (${meeting.department})`)
    .join(', ')}. Open it from the dashboard to watch the cost tick.`;
}

// data: { summary, meetings }. A missing field is handled with a short reply.
export function getChatReply(question, data = {}, currency = 'INR') {
  const text = String(question ?? '').toLowerCase().trim();
  if (!text) return 'Ask me about this week’s costs or tap a chip below.';

  const { summary = null, meetings = [] } = data ?? {};

  if (/^(hi|hello|hey|namaste|yo)\b/.test(text)) {
    return 'Hello! I am the MeetCost helper. Ask about this week’s cost, today’s meetings, or tips to keep calls short.';
  }
  if (text.includes('how') && (text.includes('work') || text.includes('meetcost') || text.includes('use'))) {
    return 'Start a live meeting from “New meeting”. MeetCost adds up everyone’s hourly rate and shows the cost every second. When you end it, the server saves the final cost, a rating and a receipt card.';
  }
  if (/(tip|cut|save|cheap|reduce|short)/.test(text)) {
    return tipsAnswer(summary, currency);
  }
  if (text.includes('today')) {
    return todayAnswer(meetings, currency);
  }
  if (text.includes('live') || text.includes('running')) {
    return liveAnswer(meetings);
  }
  if (text.includes('last') || text.includes('latest') || text.includes('recent')) {
    return lastMeetingAnswer(meetings, currency);
  }
  if (/(week|total|average|spend|spent|cost|waste|saving)/.test(text)) {
    return weekAnswer(summary, currency);
  }
  return 'I can help with this week’s cost, today’s meetings, live meetings and tips to cut costs. Try a quick chip below.';
}

export const QUICK_CHIPS = [
  "Today's meeting cost",
  'Tips to cut meeting cost',
  'How MeetCost works',
];
