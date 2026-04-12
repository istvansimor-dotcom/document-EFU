// Unit tests for thermo-validator — validateThermodynamicFeasibility, assertThermodynamicFeasibility
import { describe, it, expect } from "vitest";
import {
  validateThermodynamicFeasibility,
  assertThermodynamicFeasibility,
} from "./thermo-validator.js";

// ---------------------------------------------------------------------------
// validateThermodynamicFeasibility — valid states
// ---------------------------------------------------------------------------
describe("validateThermodynamicFeasibility — valid states", () => {
  it("accepts a minimal valid state without flr or mroi", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
    });
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it("accepts a valid state with normalised flr (0–1 range)", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.3,
    });
    expect(result.valid).toBe(true);
    expect(result.normalized.flr).toBeCloseTo(0.3, 10);
  });

  it("accepts flr expressed as a percentage (1–100) and normalises it", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 30,
    });
    expect(result.valid).toBe(true);
    expect(result.normalized.flr).toBeCloseTo(0.3, 10);
  });

  it("accepts a valid state with finite mroi", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      mroi: 3.5,
    });
    expect(result.valid).toBe(true);
    expect(result.normalized.mroi).toBe(3.5);
  });

  it("returns null for flr in normalized output when flr is undefined", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
    });
    expect(result.normalized.flr).toBeNull();
  });

  it("returns correct normalized values in the result object", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 200,
      usefulOutput: 150,
      investedEnergy: 40,
      flr: 0.25,
      mroi: 2,
    });
    expect(result.normalized.totalInput).toBe(200);
    expect(result.normalized.usefulOutput).toBe(150);
    expect(result.normalized.investedEnergy).toBe(40);
    expect(result.normalized.flr).toBeCloseTo(0.25, 10);
    expect(result.normalized.mroi).toBe(2);
  });

  it("accepts usefulOutput equal to totalInput (boundary, no excess)", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 100,
      investedEnergy: 0,
    });
    expect(result.valid).toBe(true);
  });

  it("accepts zero values for all fields", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 0,
      usefulOutput: 0,
      investedEnergy: 0,
    });
    expect(result.valid).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// validateThermodynamicFeasibility — invalid states
// ---------------------------------------------------------------------------
describe("validateThermodynamicFeasibility — invalid states", () => {
  it("returns valid=false when called with empty object (all required fields missing)", () => {
    const result = validateThermodynamicFeasibility({});
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it("returns valid=false when totalInput is negative", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: -1,
      usefulOutput: 0,
      investedEnergy: 0,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("totalInput"))).toBe(true);
  });

  it("returns valid=false when usefulOutput is negative", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: -1,
      investedEnergy: 0,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("usefulOutput"))).toBe(true);
  });

  it("returns valid=false when investedEnergy is negative", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 50,
      investedEnergy: -5,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("investedEnergy"))).toBe(true);
  });

  it("returns valid=false when usefulOutput exceeds totalInput", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 101,
      investedEnergy: 10,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("usefulOutput"))).toBe(true);
  });

  it("returns valid=false when mroi is non-zero but investedEnergy is zero", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 0,
      mroi: 2,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("MROI"))).toBe(true);
  });

  it("returns valid=false for NaN totalInput", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: NaN,
      usefulOutput: 50,
      investedEnergy: 10,
    });
    expect(result.valid).toBe(false);
  });

  it("returns valid=false for FLR out of allowed range (e.g. 150)", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 150,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("FLR"))).toBe(true);
  });

  it("returns valid=false for non-numeric FLR", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: "high",
    });
    expect(result.valid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// validateThermodynamicFeasibility — warnings
// ---------------------------------------------------------------------------
describe("validateThermodynamicFeasibility — warnings", () => {
  it("adds a warning for negative mroi (parasitic configuration)", () => {
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      mroi: -1,
    });
    expect(result.valid).toBe(true);
    expect(result.warnings.some((w) => w.includes("parasitic") || w.includes("Negative"))).toBe(true);
  });

  it("adds a warning when FLR is materially inconsistent with input-output balance", () => {
    // totalInput=100, usefulOutput=70 → actual losses=30; flr=0.6 → implied losses=60 → inconsistent
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.6,
    });
    expect(result.valid).toBe(true);
    expect(result.warnings.some((w) => w.includes("inconsistent") || w.includes("FLR"))).toBe(true);
  });

  it("does not warn when FLR is consistent with losses", () => {
    // totalInput=100, usefulOutput=70 → actual losses=30; flr=0.3 → implied losses=30 → consistent
    const result = validateThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.3,
    });
    expect(result.valid).toBe(true);
    expect(result.warnings).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// assertThermodynamicFeasibility
// ---------------------------------------------------------------------------
describe("assertThermodynamicFeasibility", () => {
  it("returns the validation object for a valid state", () => {
    const result = assertThermodynamicFeasibility({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
    });
    expect(result.valid).toBe(true);
    expect(result).toHaveProperty("normalized");
  });

  it("throws an Error for an invalid state", () => {
    expect(() =>
      assertThermodynamicFeasibility({
        totalInput: -1,
        usefulOutput: 0,
        investedEnergy: 0,
      })
    ).toThrow();
  });

  it("thrown error message contains the issue description", () => {
    expect(() =>
      assertThermodynamicFeasibility({
        totalInput: NaN,
        usefulOutput: 50,
        investedEnergy: 10,
      })
    ).toThrow(/totalInput/);
  });

  it("does not throw for a state with negative mroi (warning only)", () => {
    expect(() =>
      assertThermodynamicFeasibility({
        totalInput: 100,
        usefulOutput: 70,
        investedEnergy: 20,
        mroi: -1,
      })
    ).not.toThrow();
  });
});
