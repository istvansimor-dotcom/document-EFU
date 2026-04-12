// Unit tests for MROI engine — calculateMroi
import { describe, it, expect } from "vitest";
import { calculateMroi } from "./mroi-engine.js";

// ---------------------------------------------------------------------------
// calculateMroi
// ---------------------------------------------------------------------------
describe("calculateMroi", () => {
  it("computes deltaUsefulEfu / investedEfu for valid positive inputs", () => {
    expect(calculateMroi(10, 5)).toBeCloseTo(2.0, 10);
  });

  it("returns 0 when deltaUsefulEfu is 0", () => {
    expect(calculateMroi(0, 5)).toBe(0);
  });

  it("returns a ratio of 4 for 100 / 25", () => {
    expect(calculateMroi(100, 25)).toBeCloseTo(4.0, 10);
  });

  it("returns 1.0 for equal delta and invested values", () => {
    expect(calculateMroi(50, 50)).toBeCloseTo(1.0, 10);
  });

  it("returns a fractional MROI when delta < invested", () => {
    // 3 / 10 = 0.3
    expect(calculateMroi(3, 10)).toBeCloseTo(0.3, 10);
  });

  it("returns negative MROI for negative deltaUsefulEfu", () => {
    // -10 / 5 = -2
    expect(calculateMroi(-10, 5)).toBeCloseTo(-2.0, 10);
  });

  it("returns 0 when investedEfu is 0 (guard against division by zero)", () => {
    expect(calculateMroi(10, 0)).toBe(0);
  });

  it("returns 0 when investedEfu is negative (guard: investedEfu <= 0)", () => {
    expect(calculateMroi(10, -5)).toBe(0);
  });

  it("returns 0 for NaN deltaUsefulEfu", () => {
    expect(calculateMroi(NaN, 5)).toBe(0);
  });

  it("returns 0 for NaN investedEfu", () => {
    expect(calculateMroi(10, NaN)).toBe(0);
  });

  it("returns 0 for Infinity deltaUsefulEfu", () => {
    expect(calculateMroi(Infinity, 5)).toBe(0);
  });

  it("returns 0 for Infinity investedEfu", () => {
    expect(calculateMroi(10, Infinity)).toBe(0);
  });

  it("handles very small investedEfu without returning Infinity", () => {
    const result = calculateMroi(1, 0.001);
    expect(Number.isFinite(result)).toBe(true);
    expect(result).toBeCloseTo(1000, 5);
  });

  it("handles large inputs proportionally", () => {
    expect(calculateMroi(1e6, 1e5)).toBeCloseTo(10, 10);
  });
});
