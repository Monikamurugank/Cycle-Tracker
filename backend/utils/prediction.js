/**
 * Prediction utility
 * Predicts next period start date as: endDate + average gap between cycles
 * Default gap is 25 days if not enough historical data
 * NOTE: For informational purposes only — not a medical tool
 */

const DEFAULT_GAP = 25; // minimum days after period ends before next period starts

/**
 * Calculate predicted next period date and confidence level
 * @param {Array} cycles - Sorted cycle documents (newest first)
 * @returns {Object} prediction result
 */
const predictNextCycle = (cycles) => {
  const lastCycle = cycles[0];

  if (!lastCycle) {
    return { predictedDate: null, avgGap: DEFAULT_GAP, avgPeriodLength: 5, confidence: 'low', message: 'Not enough data' };
  }

  // Calculate average period length (flow duration) from cycles that have both start and end dates
  const completedCycles = cycles.filter((c) => c.startDate && c.endDate);

  const avgPeriodLength =
    completedCycles.length > 0
      ? Math.round(
          completedCycles.slice(0, 6).reduce((sum, c) => {
            const len = Math.ceil((new Date(c.endDate) - new Date(c.startDate)) / (1000 * 60 * 60 * 24));
            return sum + len;
          }, 0) / Math.min(completedCycles.length, 6)
        )
      : 5; // default 5 day period

  // Calculate average gap between cycles (end of one → start of next)
  // Need at least 2 completed cycles to calculate gap
  const gapSamples = [];
  for (let i = 0; i < Math.min(cycles.length - 1, 5); i++) {
    const current = cycles[i];
    const previous = cycles[i + 1]; // previous is older (array is newest first)
    if (previous.endDate && current.startDate) {
      const gap = Math.ceil(
        (new Date(current.startDate) - new Date(previous.endDate)) / (1000 * 60 * 60 * 24)
      );
      if (gap > 0) gapSamples.push(gap);
    }
  }

  const avgGap =
    gapSamples.length > 0
      ? Math.round(gapSamples.reduce((sum, g) => sum + g, 0) / gapSamples.length)
      : DEFAULT_GAP;

  // Predict from last cycle's end date + average gap
  // If current cycle has no end date yet, estimate end date = startDate + avgPeriodLength
  const baseDate = lastCycle.endDate
    ? new Date(lastCycle.endDate)
    : new Date(new Date(lastCycle.startDate).getTime() + avgPeriodLength * 24 * 60 * 60 * 1000);

  const predictedDate = new Date(baseDate);
  predictedDate.setDate(predictedDate.getDate() + avgGap);

  // Confidence based on how much historical data we have
  let confidence = 'low';
  if (gapSamples.length >= 4) {
    const variance = gapSamples.reduce((sum, g) => sum + Math.pow(g - avgGap, 2), 0) / gapSamples.length;
    const stdDev = Math.sqrt(variance);
    if (stdDev <= 3) confidence = 'high';
    else if (stdDev <= 5) confidence = 'medium';
    else confidence = 'low';
  } else if (gapSamples.length >= 2) {
    confidence = 'medium';
  }

  return {
    predictedDate,
    avgGap,
    avgPeriodLength,
    confidence,
    basedOn: gapSamples.length,
  };
};

module.exports = { predictNextCycle };
