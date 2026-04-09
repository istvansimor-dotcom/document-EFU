export function projectMetric(currentValue, annualChangeRate, periods = 1) {
  if (!Number.isFinite(currentValue) || !Number.isFinite(annualChangeRate) || !Number.isFinite(periods)) {
    return null;
  }

  return currentValue * (1 + annualChangeRate * periods);
}