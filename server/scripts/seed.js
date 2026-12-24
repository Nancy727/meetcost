// Adds sample meetings, so the dashboard has something to show.
// Run with: npm run seed. It stops if there are meetings already.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const Meeting = require('../models/Meeting');
const { calculateResults } = require('../services/meetingCalculations');

const HOUR_MS = 60 * 60 * 1000;
const team = (interns, sdes, managers) =>
  [
    { role: 'Intern', count: interns, hourlyRate: 150 },
    { role: 'SDE', count: sdes, hourlyRate: 600 },
    { role: 'Manager', count: managers, hourlyRate: 1200 },
  ].filter(({ count }) => count > 0);

// The names are invented. hoursAgo keeps every meeting in the past.
const SAMPLES = [
  {
    title: 'Weekly status round',
    department: 'Engineering',
    purpose: 'status-update',
    attendees: team(2, 4, 1),
    hoursAgo: 3,
    durationMinutes: 45,
  },
  {
    title: 'Release go or no-go',
    department: 'Engineering',
    purpose: 'decision',
    attendees: team(0, 3, 2),
    hoursAgo: 5,
    durationMinutes: 30,
    decisions: ['Release on Monday morning'],
    actionItems: [{ text: 'Write the release notes', owner: 'Asha' }],
  },
  {
    title: 'New pricing page ideas',
    department: 'Design',
    purpose: 'planning',
    attendees: team(1, 1, 1),
    hoursAgo: 8,
    durationMinutes: 60,
    decisions: ['Test two layouts'],
  },
  {
    title: 'Holiday policy announcement',
    department: 'HR',
    purpose: 'information',
    attendees: team(5, 10, 3),
    hoursAgo: 11,
    durationMinutes: 30,
  },
  {
    title: 'Sprint planning',
    department: 'Product',
    purpose: 'planning',
    attendees: team(1, 5, 1),
    hoursAgo: 7 * 24 + 2,
    durationMinutes: 90,
    decisions: ['Build the export feature first'],
    actionItems: [{ text: 'Split the export work into tasks', owner: 'Rohan' }],
  },
  {
    title: 'Sales pipeline review',
    department: 'Sales',
    purpose: 'status-update',
    attendees: team(0, 0, 4),
    hoursAgo: 7 * 24 + 6,
    durationMinutes: 60,
  },
];

function toMeeting({ hoursAgo, ...sample }) {
  const details = { decisions: [], actionItems: [], ...sample };
  const startedAt = new Date(Date.now() - hoursAgo * HOUR_MS);
  return {
    ...details,
    status: 'completed',
    startedAt,
    endedAt: new Date(startedAt.getTime() + details.durationMinutes * 60 * 1000),
    ...calculateResults(details),
  };
}

async function seed() {
  const { MONGODB_URI } = process.env;
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not set');

  await connectDB(MONGODB_URI);
  const count = await Meeting.countDocuments();
  if (count > 0) {
    console.log(`There are already ${count} meetings, so nothing was added.`);
    return;
  }
  await Meeting.create(SAMPLES.map(toMeeting));
  console.log(`Added ${SAMPLES.length} sample meetings.`);
}

seed()
  .catch((err) => {
    console.error(`Could not add sample meetings: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
