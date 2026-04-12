// Unit tests for MSBE engine — 600.2 v1.0
import { describe, it, expect } from "vitest";
import {
  validateMsbeIndicators,
  calculateMsbeScore,
  classifyMsbe,
  triggerCews,
  mapMsbeToPipeline,
  calculateCfiB,
} from "./msbe-engine.js";

// ---------------------------------------------------------------------------
// validateMsbeIndicators
// ---------------------------------------------------------------------------
describe("validateMsbeIndicators", () => {
  it("accepts valid indicators with numeric noveltyFlag", () => {
    const result = validateMsbeIndicators({
      halfLifeNorm: 0.8,
      bafNorm: 0.6,
      toxicityNorm: 0.5,
      noveltyFlag: 1,
    });
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.normalized.noveltyFlag).toBe(1);
  });

  it("accepts boolean noveltyFlag true/false", () => {
    const r1 = validateMsbeIndicators({ halfLifeNorm: 0, bafNorm: 0, toxicityNorm: 0, noveltyFlag: true });
    const r2 = validateMsbeIndicators({ halfLifeNorm: 0, bafNorm: 0, toxicityNorm: 0, noveltyFlag: false });
    expect(r1.normalized.noveltyFlag).toBe(1);
    expect(r2.normalized.noveltyFlag).toBe(0);
  });

  it("rejects out-of-range halfLifeNorm", () => {
    const result = validateMsbeIndicators({ halfLifeNorm: 1.5, bafNorm: 0.5, toxicityNorm: 0.5, noveltyFlag: 0 });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("halfLifeNorm"))).toBe(true);
  });

  it("rejects missing noveltyFlag", () => {
    const result = validateMsbeIndicators({ halfLifeNorm: 0.5, bafNorm: 0.5, toxicityNorm: 0.5, noveltyFlag: 2 });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("noveltyFlag"))).toBe(true);
  });

  it("rejects non-finite values", () => {
    const result = validateMsbeIndicators({ halfLifeNorm: NaN, bafNorm: 0.5, toxicityNorm: 0.5, noveltyFlag: 0 });
    expect(result.valid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// calculateMsbeScore
// ---------------------------------------------------------------------------
describe("calculateMsbeScore", () => {
  it("computes score correctly for a known input", () => {
    // score = 0.30×0.8 + 0.35×0.9 + 0.25×0.5 + 0.10×1
    //       = 0.24 + 0.315 + 0.125 + 0.10 = 0.78
    const result = calculateMsbeScore({ halfLifeNorm: 0.8, bafNorm: 0.9, toxicityNorm: 0.5, noveltyFlag: 1 });
    expect(result.valid).toBe(true);
    expect(result.msbeScore).toBeCloseTo(0.78, 5);
    expect(result.classification).toBe("red");
    expect(result.cewsStatus).toBe("RED");
  });

  it("returns score = 0 for all-zero inputs", () => {
    const result = calculateMsbeScore({ halfLifeNorm: 0, bafNorm: 0, toxicityNorm: 0, noveltyFlag: 0 });
    expect(result.valid).toBe(true);
    expect(result.msbeScore).toBe(0);
    expect(result.classification).toBe("green");
    expect(result.cewsStatus).toBe("GREEN");
  });

  it("returns valid: false for invalid indicators", () => {
    const result = calculateMsbeScore({ halfLifeNorm: -0.1, bafNorm: 0.5, toxicityNorm: 0.5, noveltyFlag: 0 });
    expect(result.valid).toBe(false);
    expect(result.msbeScore).toBeNull();
  });

  it("accepts custom weight overrides", () => {
    const result = calculateMsbeScore(
      { halfLifeNorm: 1, bafNorm: 0, toxicityNorm: 0, noveltyFlag: 0 },
      { weights: { halfLife: 1.0, baf: 0, toxicity: 0, novelty: 0 } },
    );
    expect(result.valid).toBe(true);
    expect(result.msbeScore).toBeCloseTo(1.0, 5);
  });

  it("exposes pipeline outputs", () => {
    const result = calculateMsbeScore({ halfLifeNorm: 0.5, bafNorm: 0.4, toxicityNorm: 0.3, noveltyFlag: 1 });
    expect(result.pipelineOutputs).toHaveProperty("cli");
    expect(result.pipelineOutputs).toHaveProperty("ics");
    expect(result.pipelineOutputs).toHaveProperty("ei");
  });
});

// ---------------------------------------------------------------------------
// classifyMsbe
// ---------------------------------------------------------------------------
describe("classifyMsbe", () => {
  it.each([
    [0.0, "green"],
    [0.39, "green"],
    [0.40, "amber"],
    [0.69, "amber"],
    [0.70, "red"],
    [0.89, "red"],
    [0.90, "critical"],
    [1.0, "critical"],
  ])("score %f → %s", (score, expected) => {
    expect(classifyMsbe(score)).toBe(expected);
  });

  it("returns 'invalid' for NaN", () => {
    expect(classifyMsbe(NaN)).toBe("invalid");
  });
});

// ---------------------------------------------------------------------------
// triggerCews
// ---------------------------------------------------------------------------
describe("triggerCews", () => {
  it("returns GREEN for score below 0.40", () => {
    expect(triggerCews(0.3, 0.5).cewsStatus).toBe("GREEN");
  });

  it("returns AMBER for score 0.40–0.69", () => {
    expect(triggerCews(0.55, 0.3).cewsStatus).toBe("AMBER");
  });

  it("returns RED for score 0.70–0.89", () => {
    expect(triggerCews(0.75, 0.3).cewsStatus).toBe("RED");
  });

  it("returns CRITICAL for score ≥ 0.90", () => {
    expect(triggerCews(0.95, 0.3).cewsStatus).toBe("CRITICAL");
  });

  it("applies precautionary rule: score ≥ 0.50 and bafNorm > 0.6 → AMBER", () => {
    const result = triggerCews(0.52, 0.7);
    expect(result.cewsStatus).toBe("AMBER");
    expect(result.precautionary).toBe(true);
  });

  it("does not trigger precautionary AMBER when bafNorm ≤ 0.6", () => {
    const result = triggerCews(0.38, 0.4);
    expect(result.cewsStatus).toBe("GREEN");
    expect(result.precautionary).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// mapMsbeToPipeline
// ---------------------------------------------------------------------------
describe("mapMsbeToPipeline", () => {
  it("computes CLI, ICS, EI correctly", () => {
    const outputs = mapMsbeToPipeline({ halfLifeNorm: 0.6, bafNorm: 0.8, toxicityNorm: 0.4, noveltyFlag: 1 });
    // CLI = min(1, 0.4×0.6 + 0.6×1) = min(1, 0.24 + 0.60) = 0.84
    expect(outputs.cli).toBeCloseTo(0.84, 5);
    // ICS = min(1, 0.7×0.8 + 0.3×0.4) = min(1, 0.56 + 0.12) = 0.68
    expect(outputs.ics).toBeCloseTo(0.68, 5);
    // EI  = min(1, 0.5×0.8 + 0.5×0.6) = min(1, 0.40 + 0.30) = 0.70
    expect(outputs.ei).toBeCloseTo(0.70, 5);
  });

  it("caps outputs at 1.0", () => {
    const outputs = mapMsbeToPipeline({ halfLifeNorm: 1, bafNorm: 1, toxicityNorm: 1, noveltyFlag: 1 });
    expect(outputs.cli).toBe(1.0);
    expect(outputs.ics).toBe(1.0);
    expect(outputs.ei).toBe(1.0);
  });

  it("returns 0 outputs for all-zero inputs", () => {
    const outputs = mapMsbeToPipeline({ halfLifeNorm: 0, bafNorm: 0, toxicityNorm: 0, noveltyFlag: 0 });
    expect(outputs.cli).toBe(0);
    expect(outputs.ics).toBe(0);
    expect(outputs.ei).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// calculateCfiB
// ---------------------------------------------------------------------------
describe("calculateCfiB", () => {
  it("sums CFI-B correctly for multiple substances", () => {
    const substances = [
      {
        indicators: { halfLifeNorm: 0.8, bafNorm: 0.9, toxicityNorm: 0.5, noveltyFlag: 1 },
        exposureWeight: 0.5,
      },
      {
        indicators: { halfLifeNorm: 0.2, bafNorm: 0.3, toxicityNorm: 0.1, noveltyFlag: 0 },
        exposureWeight: 1.0,
      },
    ];
    const result = calculateCfiB(substances);
    expect(result.valid).toBe(true);
    expect(result.items).toHaveLength(2);
    // item 0: score ≈ 0.78, contribution = 0.78 × 0.5 = 0.39
    // item 1: score = 0.30×0.2 + 0.35×0.3 + 0.25×0.1 + 0.10×0 = 0.06 + 0.105 + 0.025 = 0.19
    //          contribution = 0.19 × 1.0 = 0.19 → total ≈ 0.58
    expect(result.cfiBTotal).toBeCloseTo(0.58, 2);
  });

  it("returns valid: false for empty array", () => {
    const result = calculateCfiB([]);
    expect(result.valid).toBe(false);
  });

  it("collects issues for invalid substances without crashing", () => {
    const result = calculateCfiB([
      { indicators: { halfLifeNorm: -1, bafNorm: 0, toxicityNorm: 0, noveltyFlag: 0 }, exposureWeight: 1 },
    ]);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});
