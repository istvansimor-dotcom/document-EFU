// Unit tests for ERT engine — 600.4 v1.0
import { describe, it, expect } from "vitest";
import {
  validateErtIndicators,
  calculateErtScore,
  classifyErt,
  triggerErtCews,
  mapErtToPipeline,
} from "./ert-engine.js";

// ---------------------------------------------------------------------------
// validateErtIndicators
// ---------------------------------------------------------------------------
describe("validateErtIndicators", () => {
  it("accepts valid indicators with alternativeStateFlag=0", () => {
    const result = validateErtIndicators({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.8,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.normalized.alternativeStateFlag).toBe(0);
  });

  it("accepts alternativeStateFlag as boolean true", () => {
    const result = validateErtIndicators({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.8,
      alternativeStateFlag: true,
    });
    expect(result.valid).toBe(true);
    expect(result.normalized.alternativeStateFlag).toBe(1);
  });

  it("rejects out-of-range keystoneDeclineNorm", () => {
    const result = validateErtIndicators({
      keystoneDeclineNorm: 1.1,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("keystoneDeclineNorm"))).toBe(true);
  });

  it("rejects non-finite serviceLossNorm", () => {
    const result = validateErtIndicators({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: NaN,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(false);
  });

  it("rejects invalid alternativeStateFlag value", () => {
    const result = validateErtIndicators({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 2,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("alternativeStateFlag"))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// calculateErtScore
// ---------------------------------------------------------------------------
describe("calculateErtScore", () => {
  it("computes expected score with alternativeStateFlag=0", () => {
    // 0.35×0.5 + 0.35×0.4 + 0.20×0.6 + 0.10×0 = 0.175 + 0.14 + 0.12 + 0 = 0.435
    const result = calculateErtScore({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(true);
    expect(result.ertScore).toBeCloseTo(0.435, 5);
    expect(result.classification).toBe("precautionary");
  });

  it("computes expected score with alternativeStateFlag=1", () => {
    // 0.35×0.7 + 0.35×0.7 + 0.20×0.8 + 0.10×1 = 0.245 + 0.245 + 0.16 + 0.10 = 0.75
    const result = calculateErtScore({
      keystoneDeclineNorm: 0.7,
      serviceLossNorm: 0.7,
      recoveryTimeNorm: 0.8,
      alternativeStateFlag: 1,
    });
    expect(result.valid).toBe(true);
    expect(result.ertScore).toBeCloseTo(0.75, 5);
    expect(result.classification).toBe("red");
    expect(result.sbe3Activated).toBe(true);
  });

  it("activates SBE#3 at amber threshold (≥0.50)", () => {
    // need score ≥ 0.50: 0.35×0.6 + 0.35×0.6 + 0.20×0.6 + 0.10×0 = 0.21+0.21+0.12 = 0.54
    const result = calculateErtScore({
      keystoneDeclineNorm: 0.6,
      serviceLossNorm: 0.6,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(true);
    expect(result.ertScore).toBeCloseTo(0.54, 5);
    expect(result.sbe3Activated).toBe(true);
    expect(result.cewsStatus).toBe("AMBER");
  });

  it("returns precautionaryZone=true for score in [0.40, 0.50)", () => {
    const result = calculateErtScore({
      keystoneDeclineNorm: 0.5,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.ertScore).toBeCloseTo(0.435, 5);
    expect(result.precautionaryZone).toBe(true);
    expect(result.sbe3Activated).toBe(false);
    expect(result.cewsStatus).toBe("GREEN");
  });

  it("returns CRITICAL for score ≥ 0.85", () => {
    const result = calculateErtScore({
      keystoneDeclineNorm: 1.0,
      serviceLossNorm: 1.0,
      recoveryTimeNorm: 1.0,
      alternativeStateFlag: 1,
    });
    expect(result.valid).toBe(true);
    expect(result.ertScore).toBeCloseTo(1.0, 5);
    expect(result.classification).toBe("critical");
    expect(result.cewsStatus).toBe("CRITICAL");
    expect(result.sbe3Activated).toBe(true);
  });

  it("returns valid:false for invalid inputs", () => {
    const result = calculateErtScore({
      keystoneDeclineNorm: -0.1,
      serviceLossNorm: 0.4,
      recoveryTimeNorm: 0.6,
      alternativeStateFlag: 0,
    });
    expect(result.valid).toBe(false);
    expect(result.ertScore).toBeNull();
    expect(result.sbe3Activated).toBe(false);
  });

  it("respects weight override via options", () => {
    // All equal weight 0.25, all indicators = 1 → score = 1
    const result = calculateErtScore(
      { keystoneDeclineNorm: 1, serviceLossNorm: 1, recoveryTimeNorm: 1, alternativeStateFlag: 1 },
      { weights: { keystoneDecline: 0.25, serviceLoss: 0.25, recoveryTime: 0.25, alternativeState: 0.25 } }
    );
    expect(result.ertScore).toBeCloseTo(1.0, 5);
  });

  it("exposes pipeline outputs on valid result", () => {
    const result = calculateErtScore({
      keystoneDeclineNorm: 0.6,
      serviceLossNorm: 0.5,
      recoveryTimeNorm: 0.7,
      alternativeStateFlag: 1,
    });
    expect(result.pipelineOutputs).toHaveProperty("sbe");
    expect(result.pipelineOutputs).toHaveProperty("cews");
    expect(result.pipelineOutputs).toHaveProperty("ei");
  });
});

// ---------------------------------------------------------------------------
// classifyErt
// ---------------------------------------------------------------------------
describe("classifyErt", () => {
  it.each([
    [0.0, "green"],
    [0.39, "green"],
    [0.40, "precautionary"],
    [0.49, "precautionary"],
    [0.50, "amber"],
    [0.69, "amber"],
    [0.70, "red"],
    [0.84, "red"],
    [0.85, "critical"],
    [1.0, "critical"],
  ])("score %f → %s", (score, expected) => {
    expect(classifyErt(score)).toBe(expected);
  });

  it("returns 'invalid' for NaN", () => {
    expect(classifyErt(NaN)).toBe("invalid");
  });
});

// ---------------------------------------------------------------------------
// triggerErtCews
// ---------------------------------------------------------------------------
describe("triggerErtCews", () => {
  it("returns GREEN and no flags for score < 0.40", () => {
    const r = triggerErtCews(0.3);
    expect(r.cewsStatus).toBe("GREEN");
    expect(r.precautionaryZone).toBe(false);
    expect(r.sbe3Activated).toBe(false);
  });

  it("returns GREEN with precautionaryZone=true for score [0.40, 0.50)", () => {
    const r = triggerErtCews(0.45);
    expect(r.cewsStatus).toBe("GREEN");
    expect(r.precautionaryZone).toBe(true);
    expect(r.sbe3Activated).toBe(false);
  });

  it("returns AMBER and sbe3Activated=true for score [0.50, 0.70)", () => {
    const r = triggerErtCews(0.60);
    expect(r.cewsStatus).toBe("AMBER");
    expect(r.sbe3Activated).toBe(true);
    expect(r.precautionaryZone).toBe(false);
  });

  it("returns RED for score [0.70, 0.85)", () => {
    const r = triggerErtCews(0.75);
    expect(r.cewsStatus).toBe("RED");
    expect(r.sbe3Activated).toBe(true);
  });

  it("returns CRITICAL for score ≥ 0.85", () => {
    const r = triggerErtCews(0.90);
    expect(r.cewsStatus).toBe("CRITICAL");
    expect(r.sbe3Activated).toBe(true);
  });

  it("handles NaN gracefully", () => {
    const r = triggerErtCews(NaN);
    expect(r.cewsStatus).toBe("GREEN");
    expect(r.precautionaryZone).toBe(false);
    expect(r.sbe3Activated).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// mapErtToPipeline
// ---------------------------------------------------------------------------
describe("mapErtToPipeline", () => {
  it("computes sbe, cews, ei correctly", () => {
    // kd=0.6, sl=0.5, rt=0.8, as=1
    // sbe  = min(1, 0.5×0.6 + 0.5×0.5) = 0.55
    // cews = min(1, 0.6×0.8 + 0.4×1)   = min(1, 0.48+0.40) = 0.88
    // ei   = min(1, 0.5×0.5 + 0.5×0.6) = 0.55
    const outputs = mapErtToPipeline({
      keystoneDeclineNorm: 0.6,
      serviceLossNorm: 0.5,
      recoveryTimeNorm: 0.8,
      alternativeStateFlag: 1,
    });
    expect(outputs.sbe).toBeCloseTo(0.55, 5);
    expect(outputs.cews).toBeCloseTo(0.88, 5);
    expect(outputs.ei).toBeCloseTo(0.55, 5);
  });

  it("caps all outputs at 1.0", () => {
    const outputs = mapErtToPipeline({
      keystoneDeclineNorm: 1,
      serviceLossNorm: 1,
      recoveryTimeNorm: 1,
      alternativeStateFlag: 1,
    });
    expect(outputs.sbe).toBe(1.0);
    expect(outputs.cews).toBe(1.0);
    expect(outputs.ei).toBe(1.0);
  });

  it("returns zeros for all-zero inputs", () => {
    const outputs = mapErtToPipeline({
      keystoneDeclineNorm: 0,
      serviceLossNorm: 0,
      recoveryTimeNorm: 0,
      alternativeStateFlag: 0,
    });
    expect(outputs.sbe).toBe(0);
    expect(outputs.cews).toBe(0);
    expect(outputs.ei).toBe(0);
  });
});
