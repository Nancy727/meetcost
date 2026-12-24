const Meeting = require('../models/Meeting');
const { httpError } = require('../middleware/errorHandler');
const {
  calculateCost,
  calculateRating,
  isAsyncFriendly,
  calculatePotentialSaving,
} = require('../services/meetingCalculations');

const MS_PER_MINUTE = 60 * 1000;

function meetingNotFound() {
  return httpError(404, 'Meeting not found');
}

function alreadyEnded() {
  return httpError(409, 'This meeting has already ended');
}

function calculateResults({ attendees, durationMinutes, purpose, decisions, actionItems }) {
  return {
    totalCost: calculateCost(attendees, durationMinutes),
    potentialSaving: calculatePotentialSaving({
      attendees,
      minutes: durationMinutes,
      purpose,
      decisions,
    }),
    rating: calculateRating(decisions, actionItems),
    asyncFriendly: isAsyncFriendly(purpose, decisions),
  };
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * MS_PER_MINUTE);
}

// Uses the server clock. A meeting left running past the maximum needs a
// duration entered by hand.
function getEnding(startedAt, manualMinutes) {
  const { min, max } = Meeting.LIMITS.durationMinutes;
  const now = new Date();
  const elapsed = (now - startedAt) / MS_PER_MINUTE;

  if (elapsed <= max) {
    return { endedAt: now, durationMinutes: Math.max(min, elapsed) };
  }
  if (manualMinutes === undefined) {
    const message = `This meeting ran for over ${max} minutes. Enter its real duration`;
    throw httpError(400, 'Some fields are invalid', {
      code: 'VALIDATION_ERROR',
      fields: { durationMinutes: message },
    });
  }
  return { endedAt: addMinutes(startedAt, manualMinutes), durationMinutes: manualMinutes };
}

async function createMeeting(req, res) {
  const details = req.validated;
  const meeting = await Meeting.create({
    ...details,
    status: 'completed',
    endedAt: addMinutes(details.startedAt, details.durationMinutes),
    ...calculateResults(details),
  });
  res.status(201).json(meeting);
}

async function startMeeting(req, res) {
  const meeting = await Meeting.create({
    ...req.validated,
    status: 'live',
    startedAt: new Date(),
  });
  res.status(201).json(meeting);
}

async function endMeeting(req, res) {
  const { id } = req.params;
  const { decisions, actionItems, durationMinutes: manualMinutes } = req.validated;

  const meeting = await Meeting.findById(id);
  if (!meeting) throw meetingNotFound();
  if (meeting.status !== 'live') throw alreadyEnded();

  const ending = getEnding(meeting.startedAt, manualMinutes);
  const outcome = {
    status: 'completed',
    ...ending,
    decisions,
    actionItems,
    ...calculateResults({
      attendees: meeting.attendees,
      purpose: meeting.purpose,
      durationMinutes: ending.durationMinutes,
      decisions,
      actionItems,
    }),
  };

  // The update below skips the model's rules, so check them here.
  meeting.set(outcome);
  await meeting.validate();

  // Matching on status means only one of two simultaneous requests can succeed.
  const ended = await Meeting.findOneAndUpdate(
    { _id: id, status: 'live' },
    { $set: outcome },
    { returnDocument: 'after' }
  );
  if (!ended) {
    throw (await Meeting.exists({ _id: id })) ? alreadyEnded() : meetingNotFound();
  }
  res.json(ended);
}

async function listMeetings(req, res) {
  const { department } = req.validated;
  const filter = department ? { department } : {};
  res.json(await Meeting.find(filter).sort({ startedAt: -1 }));
}

async function getMeeting(req, res) {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw meetingNotFound();
  res.json(meeting);
}

async function deleteMeeting(req, res) {
  const meeting = await Meeting.findByIdAndDelete(req.params.id);
  if (!meeting) throw meetingNotFound();
  res.status(204).end();
}

module.exports = {
  createMeeting,
  startMeeting,
  endMeeting,
  listMeetings,
  getMeeting,
  deleteMeeting,
};
