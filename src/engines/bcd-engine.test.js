// Unit tests for BCD engine — 600.3 v1.0
import { describe, it, expect } from "vitest";
import {
  validateBcdComponents,
  calculateBcdScore,
  classifyBcd,
  triggerBcdCews,
  mapBcdToPipeline,
} from "./bcd-engine.js";

// ---------------------------------------------------------------------------
// validateBcdComponents
// ---------------------------------------------------------------------------
describe("validateBcdComponents", () => {
  it("accepts valid components with default totalCycles", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: 0.5,
      flowAnomalyScore: 0.4,
      feedbackDegradation: 0.6,
      cyclesAffected: 2,
    });
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.normalized.totalCycles).toBe(5);
    expect(result.normalized.multiCycleSynergyScore).toBeCloseTo(2 / 5, 5);
  });

  it("accepts explicit totalCycles override", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: 0.3,
      flowAnomalyScore: 0.2,
      feedbackDegradation: 0.1,
      cyclesAffected: 3,
      totalCycles: 6,
    });
    expect(result.valid).toBe(true);
    expect(result.normalized.multiCycleSynergyScore).toBeCloseTo(3 / 6, 5);
  });

  it("rejects out-of-range score component", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: 1.2,
      flowAnomalyScore: 0.4,
      feedbackDegradation: 0.5,
      cyclesAffected: 1,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("reservoirShiftScore"))).toBe(true);
  });

  it("rejects cyclesAffected exceeding totalCycles", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: 0.3,
      flowAnomalyScore: 0.3,
      feedbackDegradation: 0.3,
      cyclesAffected: 6,
      totalCycles: 5,
    });
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.includes("cyclesAffected"))).toBe(true);
  });

  it("rejects non-integer cyclesAffected", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: 0.3,
      flowAnomalyScore: 0.3,
      feedbackDegradation: 0.3,
      cyclesAffected: 1.5,
    });
    expect(result.valid).toBe(false);
  });

  it("rejects non-finite score values", () => {
    const result = validateBcdComponents({
      reservoirShiftScore: NaN,
      flowAnomalyScore: 0.3,
      feedbackDegradation: 0.3,
      cyclesAffected: 1,
    });
    expect(result.valid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// calculateBcdScore
// ---------------------------------------------------------------------------
describe("calculateBcdScore", () => {
  it("computes score without synergy (cyclesAffected = 1)", () => {
    // raw = (0.4 + 0.3 + 0.5 + 1/5) / 4 = (0.4 + 0.3 + 0.5 + 0.2) / 4 = 1.4/4 = 0.35
    const result = calculateBcdScore({
      reservoirShiftScore: 0.4,
      flowAnomalyScore: 0.3,
      feedbackDegradation: 0.5,
      cyclesAffected: 1,
    });
    expect(result.valid).toBe(true);
    expect(result.synergyApplied).toBe(false);
    expect(result.bcdScoreRaw).toBeCloseTo(0.35, 5);
    expect(result.bcdScore).toBeCloseTo(0.35, 5);
    expect(result.classification).toBe("amber"); // 0.35 == threshold
  });

  it("applies 1.5× synergy multiplier when cyclesAffected ≥ 2", () => {
    // rs=0.4, fa=0.3, fd=0.5, mc=2/5=0.4 → raw=(0.4+0.3+0.5+0.4)/4=1.6/4=0.4 → ×1.5=0.6
    const result = calculateBcdScore({
      reservoirShiftScore: 0.4,
      flowAnomalyScore: 0.3,
      feedbackDegradation: 0.5,
      cyclesAffected: 2,
    });
    expect(result.valid).toBe(true);
    expect(result.synergyApplied).toBe(true);
    expect(result.bcdScoreRaw).toBeCloseTo(0.4, 5);
    expect(result.bcdScore).toBeCloseTo(0.6, 5);
    expect(result.classification).toBe("amber");
  });

  it("caps bcdScore at 1.0 even with synergy", () => {
    const result = calculateBcdScore({
      reservoirShiftScore: 1.0,
      flowAnomalyScore: 1.0,
      feedbackDegradation: 1.0,
      cyclesAffected: 5,
    });
    expect(result.valid).toBe(true);
    expect(result.bcdScore).toBe(1.0);
  });

  it("returns valid: false for invalid components", () => {
    const result = calculateBcdScore({ reservoirShiftScore: -0.1, flowAnomalyScore: 0.3, feedbackDegradation: 0.3, cyclesAffected: 1 });
    expect(result.valid).toBe(false);
    expect(result.bcdScore).toBeNull();
  });

  it("exposes pipeline outputs on valid result", () => {
    const result = calculateBcdScore({
      reservoirShiftScore: 0.6,
      flowAnomalyScore: 0.5,
      feedbackDegradation: 0.4,
      cyclesAffected: 2,
    });
    expect(result.pipelineOutputs).toHaveProperty("cli");
    expect(result.pipelineOutputs).toHaveProperty("ics");
    expect(result.pipelineOutputs).toHaveProperty("ei");
  });
});

// ---------------------------------------------------------------------------
// classifyBcd
// ---------------------------------------------------------------------------
describe("classifyBcd", () => {
  it.each([
    [0.0, "green"],
    [0.34, "green"],
    [0.35, "amber"],
    [0.64, "amber"],
    [0.65, "red"],
    [0.84, "red"],
    [0.85, "critical"],
    [1.0, "critical"],
  ])("score %f → %s", (score, expected) => {
    expect(classifyBcd(score)).toBe(expected);
  });

  it("returns 'invalid' for NaN", () => {
    expect(classifyBcd(NaN)).toBe("invalid");
  });
});

// ---------------------------------------------------------------------------
// triggerBcdCews
// ---------------------------------------------------------------------------
describe("triggerBcdCews", () => {
  it("returns GREEN for score below 0.35", () => {
    const r = triggerBcdCews(0.3, 1);
    expect(r.cewsStatus).toBe("GREEN");
    expect(r.synergyEscalated).toBe(false);
  });

  it("returns AMBER for score 0.35–0.64, single cycle", () => {
    const r = triggerBcdCews(0.50, 1);
    expect(r.cewsStatus).toBe("AMBER");
    expect(r.synergyEscalated).toBe(false);
  });

  it("returns RED for score ≥ 0.65", () => {
    const r = triggerBcdCews(0.70, 1);
    expect(r.cewsStatus).toBe("RED");
  });

  it("returns CRITICAL for score ≥ 0.85", () => {
    const r = triggerBcdCews(0.90, 3);
    expect(r.cewsStatus).toBe("CRITICAL");
    expect(r.synergyEscalated).toBe(true);
  });

  it("applies synergy escalation to RED when cycles ≥ 2 AND score ≥ 0.55", () => {
    const r = triggerBcdCews(0.60, 2);
    expect(r.cewsStatus).toBe("RED");
    expect(r.synergyEscalated).toBe(true);
  });

  it("does NOT escalate when score < 0.55 even with cycles ≥ 2", () => {
    const r = triggerBcdCews(0.40, 2);
    expect(r.cewsStatus).toBe("AMBER");
    expect(r.synergyEscalated).toBe(false);
  });

  it("does NOT escalate when cycles < 2 even if score ≥ 0.55", () => {
    const r = triggerBcdCews(0.60, 1);
    expect(r.cewsStatus).toBe("AMBER");
    expect(r.synergyEscalated).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// mapBcdToPipeline
// ---------------------------------------------------------------------------
describe("mapBcdToPipeline", () => {
  it("computes CLI, ICS, EI correctly", () => {
    // rs=0.6, fa=0.4, fd=0.5, mc=0.4
    // CLI = min(1, 0.5×0.6 + 0.3×0.5 + 0.2×0.4) = min(1, 0.30+0.15+0.08) = 0.53
    // ICS = min(1, 0.6×0.4 + 0.4×0.5)            = min(1, 0.24+0.20)       = 0.44
    // EI  = min(1, 0.5×0.6 + 0.5×0.4)            = min(1, 0.30+0.20)       = 0.50
    const outputs = mapBcdToPipeline({
      reservoirShiftScore: 0.6,
      flowAnomalyScore: 0.4,
      feedbackDegradation: 0.5,
      multiCycleSynergyScore: 0.4,
    });
    expect(outputs.cli).toBeCloseTo(0.53, 5);
    expect(outputs.ics).toBeCloseTo(0.44, 5);
    expect(outputs.ei).toBeCloseTo(0.50, 5);
  });

  it("caps all outputs at 1.0", () => {
    const outputs = mapBcdToPipeline({
      reservoirShiftScore: 1,
      flowAnomalyScore: 1,
      feedbackDegradation: 1,
      multiCycleSynergyScore: 1,
    });
    expect(outputs.cli).toBe(1.0);
    expect(outputs.ics).toBe(1.0);
    expect(outputs.ei).toBe(1.0);
  });

  it("returns 0 outputs for all-zero inputs", () => {
    const outputs = mapBcdToPipeline({
      reservoirShiftScore: 0,
      flowAnomalyScore: 0,
      feedbackDegradation: 0,
      multiCycleSynergyScore: 0,
    });
    expect(outputs.cli).toBe(0);
    expect(outputs.ics).toBe(0);
    expect(outputs.ei).toBe(0);
  });
});
