const os = require('os');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Meeting = require('../models/Meeting');

const FIVE_MINUTES = 5 * 60 * 1000;
const UNKNOWN_ID = '0123456789abcdef01234567';

// The example group from docs/SPEC.md: 3900 per hour in total.
const attendees = [
  { role: 'Intern', count: 2, hourlyRate: 150 },
  { role: 'SDE', count: 4, hourlyRate: 600 },
  { role: 'Manager', count: 1, hourlyRate: 1200 },
];

const liveDetails = {
  title: 'Team status',
  department: 'Engineering',
  purpose: 'status-update',
  attendees,
};

// Midnight on Monday in India, when it is still Sunday in UTC.
const statusUpdate = {
  ...liveDetails,
  startedAt: '2026-12-14T00:00:00+05:30',
  durationMinutes: 45,
};

const planning = {
  title: 'Sprint planning',
  department: 'Product',
  purpose: 'planning',
  attendees: [{ role: 'SDE', count: 1, hourlyRate: 600 }],
  startedAt: '2026-12-20T22:00:00+05:30',
  durationMinutes: 60,
};

const outcomes = {
  decisions: ['Ship on Friday'],
  actionItems: [{ text: 'Write the release notes', owner: 'Asha' }],
};

let mongod;

// Uses only the temporary database started here, never the one in .env.
// The first run may have to download MongoDB.
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), {
    dbName: 'meetcost_test',
    // The MongoDB driver loads `os` with import(), which Jest blocks, so the
    // connection fails unless it is passed in here.
    runtimeAdapters: { os },
  });
  await Meeting.init();
}, FIVE_MINUTES);

beforeEach(async () => {
  await Meeting.deleteMany({});
});

// mongod is undefined if the start failed.
afterAll(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    if (mongod) await mongod.stop();
  }
}, 30000);

async function logMeeting(details) {
  const res = await request(app).post('/api/meetings').send(details);
  expect(res.status).toBe(201);
  return res.body;
}

function startMeeting() {
  return request(app).post('/api/meetings/live').send(liveDetails);
}

function endMeeting(id, body = {}) {
  return request(app).patch(`/api/meetings/${id}/end`).send(body);
}

function getMeeting(id) {
  return request(app).get(`/api/meetings/${id}`);
}

function deleteMeeting(id) {
  return request(app).delete(`/api/meetings/${id}`);
}

describe('POST /api/meetings', () => {
  test('calculates and stores the results, ignoring those the client sent', async () => {
    const res = await request(app)
      .post('/api/meetings')
      .send({ ...statusUpdate, totalCost: 1, potentialSaving: 2, rating: 'high' });

    const results = { totalCost: 2925, potentialSaving: 2275, rating: 'low' };
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(results);

    const stored = await Meeting.find().lean();
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject(results);
  });

  test('rejects missing attendees and saves nothing', async () => {
    const { attendees: _removed, ...withoutAttendees } = statusUpdate;
    const res = await request(app).post('/api/meetings').send(withoutAttendees);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toEqual({ attendees: expect.stringMatching(/\S/) });
    expect(await Meeting.countDocuments()).toBe(0);
  });
});

describe('meeting IDs', () => {
  const actions = [
    ['reading', getMeeting],
    ['ending', endMeeting],
    ['deleting', deleteMeeting],
  ];

  test.each(actions)('%s a malformed ID returns 400', async (_label, send) => {
    const res = await send('abc');
    expect(res.status).toBe(400);
    expect(res.body.error.fields).toEqual({ id: expect.stringMatching(/\S/) });
  });

  test.each(actions)('%s an unknown ID returns 404', async (_label, send) => {
    const res = await send(UNKNOWN_ID);
    expect(res.status).toBe(404);
    // A route that does not exist would also give 404, with another message.
    expect(res.body.error.message).toBe('Meeting not found');
  });
});

describe('live meetings', () => {
  test('starts as live', async () => {
    const res = await startMeeting();
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('live');

    const stored = await Meeting.findById(res.body._id).lean();
    expect(stored.status).toBe('live');
  });

  test('counts as 1 minute when ended straight away', async () => {
    const { body: started } = await startMeeting();
    const res = await endMeeting(started._id, outcomes);

    const results = { status: 'completed', durationMinutes: 1, totalCost: 65, rating: 'high' };
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(results);

    const stored = await Meeting.findById(started._id).lean();
    expect(stored).toMatchObject({ ...results, ...outcomes });
  });

  test('cannot be ended twice, and keeps the first result', async () => {
    const { body: started } = await startMeeting();
    const first = await endMeeting(started._id, outcomes);
    expect(first.status).toBe(200);
    const before = await Meeting.findById(started._id).lean();

    // Without outcomes, a second ending would change the rating to low.
    const second = await endMeeting(started._id);
    expect(second.status).toBe(409);
    expect(await Meeting.findById(started._id).lean()).toEqual(before);
  });
});

describe('GET /api/meetings', () => {
  beforeEach(async () => {
    await logMeeting(statusUpdate);
    await logMeeting(planning);
  });

  test('returns only the department asked for', async () => {
    const res = await request(app).get('/api/meetings').query({ department: 'Engineering' });
    expect(res.status).toBe(200);
    expect(res.body.map((meeting) => meeting.title)).toEqual(['Team status']);
  });

  test('returns every department without a filter', async () => {
    const res = await request(app).get('/api/meetings');
    const titles = res.body.map((meeting) => meeting.title).sort();
    expect(res.status).toBe(200);
    expect(titles).toEqual(['Sprint planning', 'Team status']);
  });
});

describe('GET /api/meetings/:id', () => {
  test('returns a live meeting with what the timer needs', async () => {
    const { body: started } = await startMeeting();
    const res = await getMeeting(started._id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ...liveDetails,
      _id: started._id,
      status: 'live',
      startedAt: started.startedAt,
    });
  });

  test('returns the results of a meeting that has ended', async () => {
    const { body: started } = await startMeeting();
    await endMeeting(started._id, outcomes);
    const res = await getMeeting(started._id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      ...outcomes,
      status: 'completed',
      totalCost: 65,
      potentialSaving: 0,
      rating: 'high',
    });
  });
});

describe('DELETE /api/meetings/:id', () => {
  test('removes only that meeting, and returns 404 the second time', async () => {
    const removed = await logMeeting(statusUpdate);
    const kept = await logMeeting(planning);

    const first = await deleteMeeting(removed._id);
    expect(first.status).toBe(204);

    const list = await request(app).get('/api/meetings');
    expect(list.body.map((meeting) => meeting._id)).toEqual([kept._id]);

    const second = await deleteMeeting(removed._id);
    expect(second.status).toBe(404);
  });
});

describe('GET /api/summary', () => {
  test('totals the completed meetings of one week in India', async () => {
    await logMeeting(statusUpdate);
    await logMeeting(planning);

    // Left out: the minute before the week, the first moment after it, and a
    // live meeting.
    await logMeeting({ ...planning, startedAt: '2026-12-13T23:59:00+05:30' });
    await logMeeting({ ...planning, startedAt: '2026-12-21T00:00:00+05:30' });
    await Meeting.create({
      ...liveDetails,
      status: 'live',
      startedAt: new Date('2026-12-16T10:00:00+05:30'),
    });

    const res = await request(app).get('/api/summary').query({ weekOf: '2026-12-16' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      weekStart: '2026-12-14',
      weekEnd: '2026-12-20',
      totalCost: 3525,
      averageCost: 1762.5,
      totalHours: 1.75,
      potentialSaving: 2275,
      meetingCount: 2,
    });
  });

  test('returns the dates and zeros for an empty week', async () => {
    const res = await request(app).get('/api/summary').query({ weekOf: '2026-12-16' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      weekStart: '2026-12-14',
      weekEnd: '2026-12-20',
      totalCost: 0,
      averageCost: 0,
      totalHours: 0,
      potentialSaving: 0,
      meetingCount: 0,
    });
  });
});
