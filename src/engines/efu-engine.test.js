// Unit tests for EFU engine — calculateEfu, calculateRacfDeviation
import { describe, it, expect } from "vitest";
import { calculateEfu, calculateRacfDeviation, RACF_BASELINE } from "./efu-engine.js";

// ---------------------------------------------------------------------------
// RACF_BASELINE constant
// ---------------------------------------------------------------------------
describe("RACF_BASELINE", () => {
  it("equals 526", () => {
    expect(RACF_BASELINE).toBe(526);
  });
});

// ---------------------------------------------------------------------------
// calculateEfu
// ---------------------------------------------------------------------------
describe("calculateEfu", () => {
  it("returns 1.0 for totalKwh equal to the default efuBase (876)", () => {
    expect(calculateEfu(876)).toBeCloseTo(1.0, 10);
  });

  it("returns 0.5 for totalKwh equal to half the base", () => {
    expect(calculateEfu(438)).toBeCloseTo(0.5, 10);
  });

  it("returns 2.0 for totalKwh equal to double the base", () => {
    expect(calculateEfu(1752)).toBeCloseTo(2.0, 10);
  });

  it("returns 0 for totalKwh = 0", () => {
    expect(calculateEfu(0)).toBe(0);
  });

  it("returns 0 for negative totalKwh", () => {
    expect(calculateEfu(-1)).toBe(0);
    expect(calculateEfu(-100)).toBe(0);
  });

  it("returns 0 for NaN totalKwh", () => {
    expect(calculateEfu(NaN)).toBe(0);
  });

  it("returns 0 for Infinity totalKwh", () => {
    expect(calculateEfu(Infinity)).toBe(0);
  });

  it("respects a custom efuBase override", () => {
    // 500 / 500 = 1.0
    expect(calculateEfu(500, 500)).toBeCloseTo(1.0, 10);
    // 250 / 500 = 0.5
    expect(calculateEfu(250, 500)).toBeCloseTo(0.5, 10);
  });

  it("uses default efuBase=876 when second argument is omitted", () => {
    expect(calculateEfu(876)).toBeCloseTo(calculateEfu(876, 876), 10);
  });

  it("returns a proportional ratio for arbitrary valid values", () => {
    expect(calculateEfu(100, 400)).toBeCloseTo(0.25, 10);
    expect(calculateEfu(300, 400)).toBeCloseTo(0.75, 10);
  });
});

// ---------------------------------------------------------------------------
// calculateRacfDeviation
// ---------------------------------------------------------------------------
describe("calculateRacfDeviation", () => {
  it("returns zero deviation when value equals the default baseline (526)", () => {
    const result = calculateRacfDeviation(526);
    expect(result.baseline).toBe(526);
    expect(result.absoluteDeviation).toBe(0);
    expect(result.percentDeviation).toBe(0);
  });

  it("returns positive deviation when value exceeds baseline", () => {
    const result = calculateRacfDeviation(626);
    expect(result.baseline).toBe(526);
    expect(result.absoluteDeviation).toBeCloseTo(100, 10);
    expect(result.percentDeviation).toBeCloseTo((100 / 526) * 100, 5);
  });

  it("returns negative deviation when value is below baseline", () => {
    const result = calculateRacfDeviation(426);
    expect(result.baseline).toBe(526);
    expect(result.absoluteDeviation).toBeCloseTo(-100, 10);
    expect(result.percentDeviation).toBeCloseTo((-100 / 526) * 100, 5);
  });

  it("returns -100% deviation for value=0", () => {
    const result = calculateRacfDeviation(0);
    expect(result.absoluteDeviation).toBeCloseTo(-526, 10);
    expect(result.percentDeviation).toBeCloseTo(-100, 5);
  });

  it("returns +100% deviation for value=1052 (double baseline)", () => {
    const result = calculateRacfDeviation(1052);
    expect(result.percentDeviation).toBeCloseTo(100, 5);
  });

  it("accepts a custom baseline", () => {
    const result = calculateRacfDeviation(600, 500);
    expect(result.baseline).toBe(500);
    expect(result.absoluteDeviation).toBeCloseTo(100, 10);
    expect(result.percentDeviation).toBeCloseTo(20, 5);
  });

  it("returns fallback for negative value", () => {
    const result = calculateRacfDeviation(-10);
    expect(result.absoluteDeviation).toBe(0);
    expect(result.percentDeviation).toBe(0);
  });

  it("returns fallback for NaN value", () => {
    const result = calculateRacfDeviation(NaN);
    expect(result.absoluteDeviation).toBe(0);
    expect(result.percentDeviation).toBe(0);
  });

  it("returns fallback when baseline is zero", () => {
    const result = calculateRacfDeviation(100, 0);
    expect(result.absoluteDeviation).toBe(0);
    expect(result.percentDeviation).toBe(0);
  });

  it("coerces string numeric input to a number", () => {
    const result = calculateRacfDeviation("526");
    expect(result.absoluteDeviation).toBe(0);
    expect(result.percentDeviation).toBe(0);
  });

  it("includes baseline in every result object", () => {
    const r1 = calculateRacfDeviation(526);
    const r2 = calculateRacfDeviation(NaN);
    expect(r1).toHaveProperty("baseline");
    expect(r2).toHaveProperty("baseline");
  });
});
