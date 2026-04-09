export const RACF_BASELINE = 526;

export function calculateEfu(totalKwh, efuBase = 876) {
  if (!Number.isFinite(totalKwh) || totalKwh < 0) {
    return 0;
  }

  return totalKwh / efuBase;
}

export function calculateRacfDeviation(value, baseline = RACF_BASELINE) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue) || numericValue < 0 || baseline <= 0) {
    return {
      baseline,
      absoluteDeviation: 0,
      percentDeviation: 0,
    };
  }

  const absoluteDeviation = numericValue - baseline;
  const percentDeviation = (absoluteDeviation / baseline) * 100;

  return {
    baseline,
    absoluteDeviation,
    percentDeviation,
  };
}