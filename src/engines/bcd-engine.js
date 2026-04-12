// EFU SYSTEM — 600.3 v1.0
// BCD: Biogeokémiai Ciklus Sérülések (Biogeochemical Cycle Damage)
// Ontológia + Computational Module | FC-APPROVED | Simor István | 2026.04.12

import { BCD_THRESHOLDS, CEWS_STATUS } from "../data/constants.js";

/**
 * Validate and normalise raw BCD component inputs.
 *
 * All four score components must be pre-normalised to ∈ [0,1] by the caller:
 *   reservoirShiftScore    = min(1, |current - baseline| / baseline)       K1
 *   flowAnomalyScore       = min(1, |z-score(flow_rate)| / 3.0)            K2
 *   feedbackDegradation    = 1 - stability_index                            K3
 *   cyclesAffected         = integer count of simultaneously damaged cycles K4
 *   totalCycles            = total reference cycles (default: 5 — C,N,P,H₂O,O₂)
 *
 * @param {object} components
 * @param {number} components.reservoirShiftScore  – K1, ∈ [0,1]
 * @param {number} components.flowAnomalyScore     – K2, ∈ [0,1]
 * @param {number} components.feedbackDegradation  – K3, ∈ [0,1]
 * @param {number} components.cyclesAffected       – K4, non-negative integer count of simultaneously damaged cycles
 * @param {number} [components.totalCycles]        – reference cycle count (default 5)
 * @returns {{ valid: boolean, issues: string[], normalized: object }}
 */
export function validateBcdComponents(components = {}) {
  const issues = [];

  function checkNorm(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      issues.push(`${name} must be a finite number.`);
      return null;
    }
    if (value < 0 || value > 1) {
      issues.push(`${name} must be between 0 and 1.`);
      return null;
    }
    return value;
  }

  const reservoirShiftScore = checkNorm(components.reservoirShiftScore, "reservoirShiftScore");
  const flowAnomalyScore = checkNorm(components.flowAnomalyScore, "flowAnomalyScore");
  const feedbackDegradation = checkNorm(components.feedbackDegradation, "feedbackDegradation");

  const totalCycles =
    components.totalCycles !== undefined ? components.totalCycles : BCD_THRESHOLDS.totalCycles;

  if (!Number.isInteger(totalCycles) || totalCycles < 1) {
    issues.push("totalCycles must be a positive integer.");
  }

  const cyclesAffected = components.cyclesAffected;
  let cyclesAffectedValid = null;
  if (!Number.isInteger(cyclesAffected) || cyclesAffected < 0) {
    issues.push("cyclesAffected must be a non-negative integer.");
  } else if (cyclesAffected > totalCycles) {
    issues.push("cyclesAffected cannot exceed totalCycles.");
  } else {
    cyclesAffectedValid = cyclesAffected;
  }

  const multiCycleSynergyScore =
    cyclesAffectedValid !== null && Number.isInteger(totalCycles) && totalCycles > 0
      ? cyclesAffectedValid / totalCycles
      : null;

  return {
    valid: issues.length === 0,
    issues,
    normalized: {
      reservoirShiftScore,
      flowAnomalyScore,
      feedbackDegradation,
      multiCycleSynergyScore,
      cyclesAffected: cyclesAffectedValid,
      totalCycles: Number.isInteger(totalCycles) ? totalCycles : null,
    },
  };
}

/**
 * Calculate BCD_score from normalised components.
 *
 * Formula (600.3 v1.0):
 *   BCD_score_raw = mean([reservoir_shift, flow_anomaly, feedback_degradation, multi_cycle_synergy])
 *   BCD_score     = min(1, raw × 1.5)  if cyclesAffected ≥ 2
 *                 = raw                otherwise
 *
 * @param {object} components – raw BCD components (see validateBcdComponents)
 * @returns {{ valid: boolean, bcdScore: number|null, bcdScoreRaw: number|null, synergyApplied: boolean,
 *             classification: string, cewsStatus: string, synergyEscalated: boolean,
 *             pipelineOutputs: object|null, diagnostics: object }}
 */
export function calculateBcdScore(components = {}) {
  const validation = validateBcdComponents(components);

  if (!validation.valid) {
    return {
      valid: false,
      bcdScore: null,
      bcdScoreRaw: null,
      synergyApplied: false,
      classification: "invalid",
      cewsStatus: null,
      synergyEscalated: false,
      pipelineOutputs: null,
      diagnostics: validation,
    };
  }

  const { reservoirShiftScore, flowAnomalyScore, feedbackDegradation, multiCycleSynergyScore, cyclesAffected } =
    validation.normalized;

  const bcdScoreRaw =
    (reservoirShiftScore + flowAnomalyScore + feedbackDegradation + multiCycleSynergyScore) / 4;

  const synergyApplied = cyclesAffected >= BCD_THRESHOLDS.synergyMinCycles;
  const bcdScore = Math.min(1.0, synergyApplied ? bcdScoreRaw * BCD_THRESHOLDS.synergyMultiplier : bcdScoreRaw);

  const classification = classifyBcd(bcdScore);
  const { cewsStatus, synergyEscalated } = triggerBcdCews(bcdScore, cyclesAffected);
  const pipelineOutputs = mapBcdToPipeline(validation.normalized);

  return {
    valid: true,
    bcdScore,
    bcdScoreRaw,
    synergyApplied,
    classification,
    cewsStatus,
    synergyEscalated,
    pipelineOutputs,
    diagnostics: validation,
  };
}

/**
 * Classify BCD score into a human-readable category.
 *
 * @param {number} score – BCD_score ∈ [0,1]
 * @returns {string}
 */
export function classifyBcd(score) {
  if (!Number.isFinite(score)) return "invalid";
  if (score >= BCD_THRESHOLDS.critical) return "critical";
  if (score >= BCD_THRESHOLDS.red) return "red";
  if (score >= BCD_THRESHOLDS.amber) return "amber";
  return "green";
}

/**
 * Determine CEWS status from BCD_score, applying the synergy escalation rule:
 *   cyclesAffected ≥ 2 AND BCD_score ≥ 0.55 → escalate to RED (synergy override)
 *   Also triggers automatic 400.1 Env. Debt Matrix entry.
 *
 * Trigger table (600.3 §IV):
 *   < 0.35  → GREEN    (routine monitoring)
 *   ≥ 0.35  → AMBER    (600.7 SBE L1)
 *   ≥ 0.65  → RED      (600.7 SBE L2–L3)
 *   ≥ 0.85  → CRITICAL (CEWS IMMEDIATE)
 *
 * @param {number} bcdScore
 * @param {number} cyclesAffected
 * @returns {{ cewsStatus: string, synergyEscalated: boolean }}
 */
export function triggerBcdCews(bcdScore, cyclesAffected) {
  if (!Number.isFinite(bcdScore)) {
    return { cewsStatus: CEWS_STATUS.GREEN, synergyEscalated: false };
  }

  // Synergy escalation rule (600.3 §IV): cycles ≥ 2 AND score ≥ 0.55 → RED
  const synergyEscalated =
    Number.isInteger(cyclesAffected) &&
    cyclesAffected >= BCD_THRESHOLDS.synergyMinCycles &&
    bcdScore >= BCD_THRESHOLDS.synergyScoreThreshold;

  if (bcdScore >= BCD_THRESHOLDS.critical) {
    return { cewsStatus: CEWS_STATUS.CRITICAL, synergyEscalated };
  }
  if (bcdScore >= BCD_THRESHOLDS.red || synergyEscalated) {
    return { cewsStatus: CEWS_STATUS.RED, synergyEscalated };
  }
  if (bcdScore >= BCD_THRESHOLDS.amber) {
    return { cewsStatus: CEWS_STATUS.AMBER, synergyEscalated: false };
  }

  return { cewsStatus: CEWS_STATUS.GREEN, synergyEscalated: false };
}

/**
 * Map BCD normalised components to 600-pipeline weights (CLI / ICS / EI).
 *
 * Formulas (600.3 §III.2):
 *   CLI = min(1, 0.5×reservoir_shift + 0.3×feedback_degradation + 0.2×flow_anomaly)  → 600.7 SBE
 *   ICS = min(1, 0.6×flow_anomaly    + 0.4×feedback_degradation)                     → 900.5 CEWS
 *   EI  = min(1, 0.5×reservoir_shift + 0.5×multi_cycle_synergy)                      → 400.1 Env. Debt
 *
 * @param {{ reservoirShiftScore, flowAnomalyScore, feedbackDegradation, multiCycleSynergyScore }} normalized
 * @returns {{ cli: number, ics: number, ei: number }}
 */
export function mapBcdToPipeline({ reservoirShiftScore, flowAnomalyScore, feedbackDegradation, multiCycleSynergyScore }) {
  const cli = Math.min(1.0, 0.5 * reservoirShiftScore + 0.3 * feedbackDegradation + 0.2 * flowAnomalyScore);
  const ics = Math.min(1.0, 0.6 * flowAnomalyScore + 0.4 * feedbackDegradation);
  const ei = Math.min(1.0, 0.5 * reservoirShiftScore + 0.5 * multiCycleSynergyScore);

  return {
    cli,  // Cycle Load Index → 600.7 SBE input
    ics,  // Internal Cycle Stability → 900.5 CEWS input
    ei,   // Exposure/Restoration Index → 400.1 Env. Debt input
  };
}
