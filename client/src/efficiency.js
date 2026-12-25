// A local, playful "Meeting Efficiency Score". It uses the server's rating and
// the user's own answer. It never changes the saved meeting.
const BASE_BY_RATING = { high: 72, medium: 52, low: 32 };

// wasNeeded: true (the call was needed), false (it could have been an email),
// or null when the user has not answered yet.
export function getEfficiencyScore({ rating, potentialSaving = 0, wasNeeded = null }) {
  let score = BASE_BY_RATING[rating] ?? 50;
  if (potentialSaving > 0) score -= 15;
  if (wasNeeded === true) score += 20;
  if (wasNeeded === false) score -= 20;
  return Math.max(5, Math.min(98, Math.round(score)));
}

export function getEfficiencyMood(score) {
  if (score >= 70) return { key: 'high', label: 'Crisp and useful' };
  if (score >= 45) return { key: 'moderate', label: 'Could be tighter' };
  return { key: 'low', label: 'Better as an email' };
}
