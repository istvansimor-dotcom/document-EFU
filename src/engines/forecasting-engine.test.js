// Unit tests for Forecasting engine — projectMetric
import { describe, it, expect } from "vitest";
import { projectMetric } from "./forecasting-engine.js";

// ---------------------------------------------------------------------------
// projectMetric
// ---------------------------------------------------------------------------
describe("projectMetric", () => {
  it("projects a 5% annual increase over 1 period", () => {
    expect(projectMetric(100, 0.05, 1)).toBeCloseTo(105, 10);
  });

  it("projects a 5% annual increase over 2 periods (linear, not compound)", () => {
    // 100 * (1 + 0.05 * 2) = 110
    expect(projectMetric(100, 0.05, 2)).toBeCloseTo(110, 10);
  });

  it("projects a 10% annual decline over 1 period", () => {
    expect(projectMetric(100, -0.1, 1)).toBeCloseTo(90, 10);
  });

  it("projects a 10% annual decline over 3 periods", () => {
    // 100 * (1 + -0.1 * 3) = 70
    expect(projectMetric(100, -0.1, 3)).toBeCloseTo(70, 10);
  });

  it("returns the current value unchanged when annualChangeRate is 0", () => {
    expect(projectMetric(100, 0, 5)).toBeCloseTo(100, 10);
  });

  it("returns the current value unchanged when periods is 0", () => {
    expect(projectMetric(200, 0.5, 0)).toBeCloseTo(200, 10);
  });

  it("uses default periods=1 when third argument is omitted", () => {
    expect(projectMetric(100, 0.1)).toBeCloseTo(110, 10);
  });

  it("returns 0 when currentValue is 0 regardless of rate and periods", () => {
    expect(projectMetric(0, 0.1, 5)).toBe(0);
  });

  it("handles negative currentValue correctly", () => {
    // -50 * (1 + 0.1 * 1) = -55
    expect(projectMetric(-50, 0.1, 1)).toBeCloseTo(-55, 10);
  });

  it("handles fractional periods", () => {
    // 100 * (1 + 0.12 * 0.5) = 106
    expect(projectMetric(100, 0.12, 0.5)).toBeCloseTo(106, 10);
  });

  it("returns null for NaN currentValue", () => {
    expect(projectMetric(NaN, 0.05, 1)).toBeNull();
  });

  it("returns null for NaN annualChangeRate", () => {
    expect(projectMetric(100, NaN, 1)).toBeNull();
  });

  it("returns null for NaN periods", () => {
    expect(projectMetric(100, 0.05, NaN)).toBeNull();
  });

  it("returns null for Infinity currentValue", () => {
    expect(projectMetric(Infinity, 0.05, 1)).toBeNull();
  });

  it("returns null for Infinity annualChangeRate", () => {
    expect(projectMetric(100, Infinity, 1)).toBeNull();
  });

  it("returns null for Infinity periods", () => {
    expect(projectMetric(100, 0.05, Infinity)).toBeNull();
  });

  it("handles large projection correctly", () => {
    // 1000 * (1 + 0.02 * 50) = 2000
    expect(projectMetric(1000, 0.02, 50)).toBeCloseTo(2000, 10);
  });
});
