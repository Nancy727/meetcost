const Meeting = require('../models/Meeting');
const { getWeek } = require('../services/week');
const { roundToTwo } = require('../services/meetingCalculations');

const EMPTY_TOTALS = { cost: 0, minutes: 0, saving: 0, count: 0 };

async function getSummary(req, res) {
  const { weekOf, department } = req.validated;
  const { weekStart, weekEnd, start, end } = getWeek(weekOf);

  const match = { status: 'completed', startedAt: { $gte: start, $lt: end } };
  if (department) match.department = department;

  // The result is an empty list when no meeting matches.
  const [totals = EMPTY_TOTALS] = await Meeting.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        cost: { $sum: '$totalCost' },
        minutes: { $sum: '$durationMinutes' },
        saving: { $sum: '$potentialSaving' },
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({
    weekStart,
    weekEnd,
    totalCost: roundToTwo(totals.cost),
    averageCost: totals.count > 0 ? roundToTwo(totals.cost / totals.count) : 0,
    totalHours: roundToTwo(totals.minutes / 60),
    potentialSaving: roundToTwo(totals.saving),
    meetingCount: totals.count,
  });
}

module.exports = { getSummary };
