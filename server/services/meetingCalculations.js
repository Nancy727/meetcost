// Pure calculations from docs/SPEC.md. They expect input that is already valid.

const ASYNC_PURPOSES = ['status-update', 'information'];
const ASYNC_MINUTES = 10; // Time still spent when a meeting is replaced by an update.

function roundToTwo(value) {
  return Math.round(value * 100) / 100;
}

// Unrounded, so that callers round only their final result.
function exactCost(attendees, minutes) {
  const hourlyGroupRate = attendees.reduce(
    (sum, { count, hourlyRate }) => sum + count * hourlyRate,
    0
  );
  return (hourlyGroupRate * minutes) / 60;
}

function hasOwner({ owner }) {
  return Boolean(owner && owner.trim());
}

function calculateCost(attendees, minutes) {
  return roundToTwo(exactCost(attendees, minutes));
}

function calculateRating(decisions, actionItems) {
  const hasDecision = decisions.length > 0;
  const hasOwnedAction = actionItems.some(hasOwner);

  if (hasDecision && hasOwnedAction) return 'high';
  if (hasDecision || hasOwnedAction) return 'medium';
  return 'low';
}

function isAsyncFriendly(purpose, decisions) {
  return ASYNC_PURPOSES.includes(purpose) && decisions.length === 0;
}

function calculatePotentialSaving({ attendees, minutes, purpose, decisions }) {
  if (!isAsyncFriendly(purpose, decisions)) return 0;

  const saving = exactCost(attendees, minutes) - exactCost(attendees, ASYNC_MINUTES);
  return roundToTwo(Math.max(0, saving));
}

// Everything the server works out for a finished meeting.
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

module.exports = {
  roundToTwo,
  calculateCost,
  calculateRating,
  isAsyncFriendly,
  calculatePotentialSaving,
  calculateResults,
};
