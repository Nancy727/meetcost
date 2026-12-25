// Cost moods for Cost Buddy and the live cost pulse, without React, so they are
// easy to read. These only describe the display. The server still decides every
// final cost and rating.
export const MODERATE_FROM = 500;
export const HIGH_FROM = 1500;

export const LEVEL_LABELS = {
  low: 'Calm',
  moderate: 'Heating up',
  high: 'High cost',
};

// cost is rupees. Missing, negative and zero costs are calm.
export function getCostLevel(cost) {
  if (!(cost >= MODERATE_FROM)) return 'low';
  return cost >= HIGH_FROM ? 'high' : 'moderate';
}

// A finished meeting follows its rating, the same way Penny does.
export function getMeetingLevel({ cost, status, rating }) {
  if (status === 'completed') {
    if (rating === 'low') return 'high';
    if (rating === 'medium') return 'moderate';
    return 'low';
  }
  return getCostLevel(cost);
}

// The dashboard has no single meeting, so it uses the week's summary.
export function getDashboardLevel(summary) {
  if (!summary || summary.meetingCount === 0) return 'low';
  if (summary.potentialSaving > 0) return 'high';
  return summary.totalCost >= MODERATE_FROM ? 'moderate' : 'low';
}

const TIPS = {
  low: [
    "All calm. I'm keeping an eye on the clock.",
    'Keep it crisp!',
    'Short meetings, happy wallets.',
  ],
  moderate: [
    'Hmm, the meter is warming up.',
    'Still useful? Check the agenda.',
    'Keep it crisp!',
  ],
  high: [
    "That could've been an email!",
    'Wrap up soon. The coins are piling up.',
    'Your wallet is feeling toasty!',
  ],
};

export function getBuddyTips(level) {
  return TIPS[level] ?? TIPS.low;
}
