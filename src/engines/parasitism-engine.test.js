// Unit tests for Parasitism engine — calculateParasitismIndex, classifyParasitism
import { describe, it, expect } from "vitest";
import { calculateParasitismIndex, classifyParasitism } from "./parasitism-engine.js";

// ---------------------------------------------------------------------------
// classifyParasitism
// ---------------------------------------------------------------------------
describe("classifyParasitism", () => {
  it.each([
    [0.0, "regenerative"],
    [0.1, "regenerative"],
    [0.32, "regenerative"],
    [0.33, "transitional"],
    [0.5, "transitional"],
    [0.65, "transitional"],
    [0.66, "parasitic"],
    [0.8, "parasitic"],
    [1.0, "parasitic"],
  ])("index %f → %s", (index, expected) => {
    expect(classifyParasitism(index)).toBe(expected);
  });

  it("returns 'invalid' for NaN", () => {
    expect(classifyParasitism(NaN)).toBe("invalid");
  });

  it("returns 'invalid' for Infinity", () => {
    expect(classifyParasitism(Infinity)).toBe("invalid");
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — invalid inputs
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — invalid inputs", () => {
  it("returns valid=false when totalInput is missing", () => {
    const result = calculateParasitismIndex({ usefulOutput: 50, investedEnergy: 10 });
    expect(result.valid).toBe(false);
    expect(result.parasitismIndex).toBeNull();
    expect(result.classification).toBe("invalid");
  });

  it("returns valid=false when usefulOutput exceeds totalInput", () => {
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 110,
      investedEnergy: 10,
    });
    expect(result.valid).toBe(false);
  });

  it("returns valid=false for negative totalInput", () => {
    const result = calculateParasitismIndex({
      totalInput: -1,
      usefulOutput: 0,
      investedEnergy: 0,
    });
    expect(result.valid).toBe(false);
  });

  it("exposes diagnostics on invalid result", () => {
    const result = calculateParasitismIndex({});
    expect(result).toHaveProperty("diagnostics");
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — regenerative zone
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — regenerative zone", () => {
  it("classifies as 'regenerative' for high mroi and low flr", () => {
    // totalInput=100, usefulOutput=70, investedEnergy=20, flr=0.3 (consistent), mroi=5
    // normalizedFlr=0.3, mroiPenalty=0 (mroi≥3), crossScalePressure default=0.5
    // PI = 0.3*0.45 + 0*0.35 + 0.5*0.2 = 0.135 + 0 + 0.1 = 0.235
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.3,
      mroi: 5,
    });
    expect(result.valid).toBe(true);
    expect(result.parasitismIndex).toBeCloseTo(0.235, 5);
    expect(result.classification).toBe("regenerative");
  });

  it("returns valid=true with all expected fields on regenerative result", () => {
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.3,
      mroi: 5,
    });
    expect(result).toHaveProperty("parasitismIndex");
    expect(result).toHaveProperty("classification");
    expect(result).toHaveProperty("components");
    expect(result).toHaveProperty("diagnostics");
    expect(result).toHaveProperty("note");
  });

  it("exposes flrPressure, mroiPenalty, crossScalePressure in components", () => {
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 70,
      investedEnergy: 20,
      flr: 0.3,
      mroi: 5,
    });
    expect(result.components).toHaveProperty("flrPressure");
    expect(result.components).toHaveProperty("mroiPenalty");
    expect(result.components).toHaveProperty("crossScalePressure");
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — transitional zone
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — transitional zone", () => {
  it("classifies as 'transitional' for moderate mroi and mid flr", () => {
    // totalInput=100, usefulOutput=50, investedEnergy=10, flr=0.5 (consistent), mroi=1.5
    // normalizedFlr=0.5, mroiPenalty=(3-1.5)/3=0.5, crossScalePressure default=0.5
    // PI = 0.5*0.45 + 0.5*0.35 + 0.5*0.2 = 0.225 + 0.175 + 0.1 = 0.5
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 50,
      investedEnergy: 10,
      flr: 0.5,
      mroi: 1.5,
    });
    expect(result.valid).toBe(true);
    expect(result.parasitismIndex).toBeCloseTo(0.5, 5);
    expect(result.classification).toBe("transitional");
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — parasitic zone
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — parasitic zone", () => {
  it("classifies as 'parasitic' for high flr and zero mroi", () => {
    // totalInput=100, usefulOutput=20, investedEnergy=5, flr=0.8 (consistent), mroi=0, csp=0.9
    // normalizedFlr=0.8, mroiPenalty=1 (mroi<=0), crossScalePressure=0.9
    // PI = 0.8*0.45 + 1*0.35 + 0.9*0.2 = 0.36 + 0.35 + 0.18 = 0.89
    const result = calculateParasitismIndex({
      totalInput: 100,
      usefulOutput: 20,
      investedEnergy: 5,
      flr: 0.8,
      mroi: 0,
      crossScalePressure: 0.9,
    });
    expect(result.valid).toBe(true);
    expect(result.parasitismIndex).toBeCloseTo(0.89, 5);
    expect(result.classification).toBe("parasitic");
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — custom weights
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — custom weights", () => {
  it("respects custom weight overrides", () => {
    // All weight on flr, flr=0.3 → PI = 0.3
    const result = calculateParasitismIndex(
      {
        totalInput: 100,
        usefulOutput: 70,
        investedEnergy: 20,
        flr: 0.3,
        mroi: 5,
      },
      { weights: { flr: 1.0, mroi: 0, crossScalePressure: 0 } }
    );
    expect(result.valid).toBe(true);
    expect(result.parasitismIndex).toBeCloseTo(0.3, 5);
  });
});

// ---------------------------------------------------------------------------
// calculateParasitismIndex — crossScalePressure handling
// ---------------------------------------------------------------------------
describe("calculateParasitismIndex — crossScalePressure clamping", () => {
  it("clamps crossScalePressure values above 1 to 1", () => {
    const result = calculateParasitismIndex(
      {
        totalInput: 100,
        usefulOutput: 70,
        investedEnergy: 20,
        flr: 0.3,
        mroi: 5,
        crossScalePressure: 2.0,
      }
    );
    expect(result.valid).toBe(true);
    expect(result.components.crossScalePressure).toBe(1.0);
  });

  it("clamps crossScalePressure values below 0 to 0", () => {
    const result = calculateParasitismIndex(
      {
        totalInput: 100,
        usefulOutput: 70,
        investedEnergy: 20,
        flr: 0.3,
        mroi: 5,
        crossScalePressure: -0.5,
      }
    );
    expect(result.valid).toBe(true);
    expect(result.components.crossScalePressure).toBe(0);
  });
});
