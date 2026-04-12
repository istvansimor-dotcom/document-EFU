// Unit tests for HMI engine — calculateHmi
import { describe, it, expect } from "vitest";
import { calculateHmi } from "./hmi-engine.js";

// ---------------------------------------------------------------------------
// calculateHmi
// ---------------------------------------------------------------------------
describe("calculateHmi", () => {
  it("returns 0 when called with no arguments (all defaults)", () => {
    expect(calculateHmi()).toBe(0);
  });

  it("returns 0 when called with an empty object", () => {
    expect(calculateHmi({})).toBe(0);
  });

  it("computes (laborHours + coordinationHours) * intensity", () => {
    // (8 + 2) * 1 = 10
    expect(calculateHmi({ laborHours: 8, coordinationHours: 2, intensity: 1 })).toBeCloseTo(10, 10);
  });

  it("scales the result by intensity > 1", () => {
    // (8 + 2) * 2 = 20
    expect(calculateHmi({ laborHours: 8, coordinationHours: 2, intensity: 2 })).toBeCloseTo(20, 10);
  });

  it("scales the result by fractional intensity", () => {
    // (10 + 0) * 0.5 = 5
    expect(calculateHmi({ laborHours: 10, coordinationHours: 0, intensity: 0.5 })).toBeCloseTo(5, 10);
  });

  it("returns 0 when intensity is 0", () => {
    expect(calculateHmi({ laborHours: 8, coordinationHours: 4, intensity: 0 })).toBe(0);
  });

  it("handles coordination-only hours correctly", () => {
    // (0 + 5) * 3 = 15
    expect(calculateHmi({ laborHours: 0, coordinationHours: 5, intensity: 3 })).toBeCloseTo(15, 10);
  });

  it("handles labor-only hours correctly", () => {
    // (6 + 0) * 1.5 = 9
    expect(calculateHmi({ laborHours: 6, coordinationHours: 0, intensity: 1.5 })).toBeCloseTo(9, 10);
  });

  it("defaults laborHours to 0 when omitted", () => {
    expect(calculateHmi({ coordinationHours: 4, intensity: 2 })).toBeCloseTo(8, 10);
  });

  it("defaults coordinationHours to 0 when omitted", () => {
    expect(calculateHmi({ laborHours: 4, intensity: 2 })).toBeCloseTo(8, 10);
  });

  it("defaults intensity to 1 when omitted", () => {
    expect(calculateHmi({ laborHours: 3, coordinationHours: 2 })).toBeCloseTo(5, 10);
  });

  it("handles large values without overflow", () => {
    // (1000 + 500) * 10 = 15000
    expect(calculateHmi({ laborHours: 1000, coordinationHours: 500, intensity: 10 })).toBeCloseTo(15000, 5);
  });

  it("treats negative hours as passed (no guard, arithmetic applies)", () => {
    // (-2 + 4) * 1 = 2
    expect(calculateHmi({ laborHours: -2, coordinationHours: 4, intensity: 1 })).toBeCloseTo(2, 10);
  });
});
