// The server's ratings in words.
export const RATINGS = {
  high: { label: 'High', reason: 'It has a decision and an action item with an owner.' },
  medium: {
    label: 'Medium',
    reason: 'It has a decision or an action item with an owner, but not both.',
  },
  low: { label: 'Low', reason: 'It has no decision and no action item with an owner.' },
};
