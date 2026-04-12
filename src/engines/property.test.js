import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { calculateEfu } from './efu-engine.js';
import { calculateMroi } from './mroi-engine.js';
import { projectMetric } from './forecasting-engine.js';

// ─── calculateEfu ────────────────────────────────────────────────────────────

describe('calculateEfu – property-based', () => {
  it('returns a non-negative number for any valid input', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e9, noNaN: true }),
        fc.double({ min: 0.001, max: 1e6, noNaN: true }),
        (totalKwh, efuBase) => {
          const result = calculateEfu(totalKwh, efuBase);
          expect(result).toBeGreaterThanOrEqual(0);
        }
      )
    );
  });

  it('is monotonically non-decreasing in totalKwh (fixed efuBase)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        fc.double({ min: 0.001, max: 1e6, noNaN: true }),
        (a, b, efuBase) => {
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          expect(calculateEfu(lo, efuBase)).toBeLessThanOrEqual(calculateEfu(hi, efuBase));
        }
      )
    );
  });

  it('is scale-invariant: doubling efuBase halves the result', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 1e6, noNaN: true }),
        fc.double({ min: 0.001, max: 1e4, noNaN: true }),
        (totalKwh, efuBase) => {
          expect(calculateEfu(totalKwh, efuBase * 2)).toBeCloseTo(
            calculateEfu(totalKwh, efuBase) / 2,
            8
          );
        }
      )
    );
  });

  it('returns 0 for totalKwh = 0 (zero invariant)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.001, max: 1e6, noNaN: true }),
        (efuBase) => {
          expect(calculateEfu(0, efuBase)).toBe(0);
        }
      )
    );
  });

  it('returns 0 for any invalid totalKwh (negative, NaN, Infinity)', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.double({ max: -Number.EPSILON, noNaN: true }),
          fc.constant(NaN),
          fc.constant(Infinity),
          fc.constant(-Infinity)
        ),
        (invalid) => {
          expect(calculateEfu(invalid)).toBe(0);
        }
      )
    );
  });
});

// ─── calculateMroi ───────────────────────────────────────────────────────────

describe('calculateMroi – property-based', () => {
  it('returns a finite number for bounded valid inputs', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e100, max: 1e100, noNaN: true }),
        fc.double({ min: 1e-100, max: 1e100, noNaN: true }),
        (deltaUsefulEfu, investedEfu) => {
          const result = calculateMroi(deltaUsefulEfu, investedEfu);
          expect(Number.isFinite(result)).toBe(true);
        }
      )
    );
  });

  it('is linear in deltaUsefulEfu: mroi(k*d, i) = k * mroi(d, i)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.double({ min: 0.001, max: 1e6, noNaN: true }),
        fc.double({ min: -100, max: 100, noNaN: true }),
        (delta, invested, k) => {
          expect(calculateMroi(k * delta, invested)).toBeCloseTo(
            k * calculateMroi(delta, invested),
            8
          );
        }
      )
    );
  });

  it('is inversely proportional to investedEfu: doubling invested halves mroi', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 1e6, noNaN: true }),
        fc.double({ min: 0.001, max: 1e4, noNaN: true }),
        (delta, invested) => {
          expect(calculateMroi(delta, invested * 2)).toBeCloseTo(
            calculateMroi(delta, invested) / 2,
            8
          );
        }
      )
    );
  });

  it('returns 0 when investedEfu <= 0 or inputs are invalid', () => {
    fc.assert(
      fc.property(
        fc.double({ noNaN: true }),
        fc.oneof(
          fc.double({ max: 0, noNaN: true }),
          fc.constant(NaN),
          fc.constant(Infinity),
          fc.constant(-Infinity)
        ),
        (delta, badInvested) => {
          expect(calculateMroi(delta, badInvested)).toBe(0);
        }
      )
    );
  });

  it('returns 0 when deltaUsefulEfu is invalid', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant(NaN), fc.constant(Infinity), fc.constant(-Infinity)),
        fc.double({ min: 0.001, max: 1e6, noNaN: true }),
        (badDelta, invested) => {
          expect(calculateMroi(badDelta, invested)).toBe(0);
        }
      )
    );
  });
});

// ─── projectMetric ────────────────────────────────────────────────────────────

describe('projectMetric – property-based', () => {
  it('returns a finite number for any valid inputs', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.double({ min: -1, max: 1, noNaN: true }),
        fc.integer({ min: 0, max: 50 }),
        (current, rate, periods) => {
          const result = projectMetric(current, rate, periods);
          expect(result).not.toBeNull();
          expect(Number.isFinite(result)).toBe(true);
        }
      )
    );
  });

  it('returns currentValue unchanged when periods = 0', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.double({ min: -10, max: 10, noNaN: true }),
        (current, rate) => {
          expect(projectMetric(current, rate, 0)).toBeCloseTo(current, 8);
        }
      )
    );
  });

  it('returns currentValue unchanged when annualChangeRate = 0', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1e6, max: 1e6, noNaN: true }),
        fc.integer({ min: 0, max: 100 }),
        (current, periods) => {
          expect(projectMetric(current, 0, periods)).toBeCloseTo(current, 8);
        }
      )
    );
  });

  it('is monotonically non-decreasing in periods when rate > 0 and current > 0', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 1e4, noNaN: true }),
        fc.double({ min: 0.001, max: 1, noNaN: true }),
        fc.integer({ min: 0, max: 20 }),
        fc.integer({ min: 0, max: 20 }),
        (current, rate, p1, p2) => {
          const lo = Math.min(p1, p2);
          const hi = Math.max(p1, p2);
          expect(projectMetric(current, rate, lo)).toBeLessThanOrEqual(
            projectMetric(current, rate, hi)
          );
        }
      )
    );
  });

  it('is linear in currentValue: project(k*c, r, p) = k * project(c, r, p)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 1e4, noNaN: true }),
        fc.double({ min: -0.5, max: 0.5, noNaN: true }),
        fc.integer({ min: 1, max: 20 }),
        fc.double({ min: -10, max: 10, noNaN: true }),
        (current, rate, periods, k) => {
          expect(projectMetric(k * current, rate, periods)).toBeCloseTo(
            k * projectMetric(current, rate, periods),
            6
          );
        }
      )
    );
  });

  it('returns null for any invalid (non-finite) input', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constant(NaN), fc.constant(Infinity), fc.constant(-Infinity)),
        fc.double({ noNaN: true }),
        fc.integer({ min: 0, max: 10 }),
        (badCurrent, rate, periods) => {
          expect(projectMetric(badCurrent, rate, periods)).toBeNull();
        }
      )
    );
  });
});
