// EFU SYSTEM — 600.2 v1.0
// MSBE: Molekuláris Rendszerhátár-Események (Molecular System Boundary Events)
// Ontológia + Computational Module | FC-APPROVED | Simor István | 2026.04.12

import { MSBE_WEIGHTS, MSBE_THRESHOLDS, MSBE_CEWS_STATUS } from "../data/constants.js";

/**
 * Validate and normalise raw MSBE indicator inputs.
 *
 * @param {object} indicators
 * @param {number} indicators.halfLifeNorm   – normalised biological half-life  ∈ [0,1]
 * @param {number} indicators.bafNorm        – normalised bioaccumulation factor ∈ [0,1]
 * @param {number} indicators.toxicityNorm   – normalised metabolite/parent toxicity ratio ∈ [0,1]
 * @param {number|boolean} indicators.noveltyFlag – 1/true = no natural analogue; 0/false = analogue exists
 * @returns {{ valid: boolean, issues: string[], normalized: object }}
 */
export function validateMsbeIndicators(indicators = {}) {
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

  const halfLifeNorm = checkNorm(indicators.halfLifeNorm, "halfLifeNorm");
  const bafNorm = checkNorm(indicators.bafNorm, "bafNorm");
  const toxicityNorm = checkNorm(indicators.toxicityNorm, "toxicityNorm");

  let noveltyFlag;
  const rawNovelty = indicators.noveltyFlag;
  if (rawNovelty === true || rawNovelty === 1) {
    noveltyFlag = 1;
  } else if (rawNovelty === false || rawNovelty === 0) {
    noveltyFlag = 0;
  } else {
    issues.push("noveltyFlag must be 0/false (analogue exists) or 1/true (no natural analogue).");
    noveltyFlag = null;
  }

  return {
    valid: issues.length === 0,
    issues,
    normalized: { halfLifeNorm, bafNorm, toxicityNorm, noveltyFlag },
  };
}

/**
 * Calculate MSBE_score from normalised indicators.
 *
 * Formula (600.2 v1.0):
 *   MSBE_score = 0.30×half_life_norm + 0.35×baf_norm + 0.25×toxicity_norm + 0.10×novelty_flag
 *
 * @param {object} indicators – raw MSBE indicators (see validateMsbeIndicators)
 * @param {object} [options]
 * @param {object} [options.weights] – override default weights (must still sum to 1.0)
 * @returns {{ valid: boolean, msbeScore: number|null, classification: string, cewsStatus: string, precautionary: boolean, pipelineOutputs: object, diagnostics: object }}
 */
export function calculateMsbeScore(indicators = {}, options = {}) {
  const validation = validateMsbeIndicators(indicators);

  if (!validation.valid) {
    return {
      valid: false,
      msbeScore: null,
      classification: "invalid",
      cewsStatus: null,
      precautionary: false,
      pipelineOutputs: null,
      diagnostics: validation,
    };
  }

  const weights = { ...MSBE_WEIGHTS, ...(options.weights || {}) };
  const { halfLifeNorm, bafNorm, toxicityNorm, noveltyFlag } = validation.normalized;

  const msbeScore =
    weights.halfLife * halfLifeNorm +
    weights.baf * bafNorm +
    weights.toxicity * toxicityNorm +
    weights.novelty * noveltyFlag;

  const classification = classifyMsbe(msbeScore);
  const { cewsStatus, precautionary } = triggerCews(msbeScore, bafNorm);
  const pipelineOutputs = mapMsbeToPipeline(validation.normalized);

  return {
    valid: true,
    msbeScore,
    classification,
    cewsStatus,
    precautionary,
    pipelineOutputs,
    diagnostics: validation,
  };
}

/**
 * Classify MSBE score into a human-readable category.
 *
 * @param {number} score – MSBE_score ∈ [0,1]
 * @returns {string}
 */
export function classifyMsbe(score) {
  if (!Number.isFinite(score)) return "invalid";
  if (score >= MSBE_THRESHOLDS.critical) return "critical";
  if (score >= MSBE_THRESHOLDS.red) return "red";
  if (score >= MSBE_THRESHOLDS.amber) return "amber";
  return "green";
}

/**
 * Determine CEWS status from MSBE_score, applying the precautionary rule:
 *   MSBE_score ≥ 0.50 AND baf_norm > 0.6 → AMBER even without other evidence.
 *
 * Trigger table (600.2 §IV):
 *   < 0.40  → GREEN   (routine monitoring)
 *   ≥ 0.40  → AMBER   (600.7 SBE L1)
 *   ≥ 0.70  → RED     (600.7 SBE L2–L3)
 *   ≥ 0.90  → CRITICAL (CEWS IMMEDIATE)
 *
 * @param {number} msbeScore
 * @param {number} bafNorm
 * @returns {{ cewsStatus: string, precautionary: boolean }}
 */
export function triggerCews(msbeScore, bafNorm) {
  if (!Number.isFinite(msbeScore)) {
    return { cewsStatus: MSBE_CEWS_STATUS.GREEN, precautionary: false };
  }

  // Precautionary rule (600.2 §IV): MSBE_score ≥ 0.50 AND baf_norm > 0.6
  // → annotate AMBER as precautionary even when evidence may be incomplete.
  const precautionary =
    Number.isFinite(bafNorm) &&
    msbeScore >= 0.50 &&
    bafNorm > MSBE_THRESHOLDS.precautionaryBaf;

  if (msbeScore >= MSBE_THRESHOLDS.critical) {
    return { cewsStatus: MSBE_CEWS_STATUS.CRITICAL, precautionary };
  }
  if (msbeScore >= MSBE_THRESHOLDS.red) {
    return { cewsStatus: MSBE_CEWS_STATUS.RED, precautionary };
  }
  if (msbeScore >= MSBE_THRESHOLDS.amber) {
    return { cewsStatus: MSBE_CEWS_STATUS.AMBER, precautionary };
  }

  return { cewsStatus: MSBE_CEWS_STATUS.GREEN, precautionary: false };
}

/**
 * Map MSBE normalised indicators to 600-pipeline weights (CLI / ICS / EI).
 *
 * Formulas (600.2 §III.2):
 *   CLI = min(1, 0.4×half_life_norm + 0.6×novelty_flag)  → 600.52 PFAS input
 *   ICS = min(1, 0.7×baf_norm       + 0.3×toxicity_norm) → 600.51 Plastic Metabolism input
 *   EI  = min(1, 0.5×baf_norm       + 0.5×half_life_norm) → 600.0 P_syn modifier
 *
 * @param {{ halfLifeNorm: number, bafNorm: number, toxicityNorm: number, noveltyFlag: number }} normalized
 * @returns {{ cli: number, ics: number, ei: number }}
 */
export function mapMsbeToPipeline({ halfLifeNorm, bafNorm, toxicityNorm, noveltyFlag }) {
  const cli = Math.min(1.0, 0.4 * halfLifeNorm + 0.6 * noveltyFlag);
  const ics = Math.min(1.0, 0.7 * bafNorm + 0.3 * toxicityNorm);
  const ei = Math.min(1.0, 0.5 * bafNorm + 0.5 * halfLifeNorm);

  return {
    cli,  // Chemical Load Index  → 600.52
    ics,  // Internal Chemical Score → 600.51
    ei,   // Exposure Index → 600.0 P_syn
  };
}

/**
 * Compute CFI-B (Chemical Flow Index – Biosphere) for a set of substances.
 *
 * Formula (600.2 §IV.1):
 *   CFI_B_total = Σ (MSBE_score_i × exposure_weight_i)
 *
 * @param {Array<{ indicators: object, exposureWeight: number }>} substances
 * @returns {{ valid: boolean, cfiBTotal: number|null, items: Array, issues: string[] }}
 */
export function calculateCfiB(substances = []) {
  if (!Array.isArray(substances) || substances.length === 0) {
    return { valid: false, cfiBTotal: null, items: [], issues: ["substances must be a non-empty array."] };
  }

  const issues = [];
  const items = [];
  let cfiBTotal = 0;

  for (let i = 0; i < substances.length; i++) {
    const { indicators, exposureWeight } = substances[i];

    if (typeof exposureWeight !== "number" || !Number.isFinite(exposureWeight) || exposureWeight < 0) {
      issues.push(`substances[${i}].exposureWeight must be a finite non-negative number.`);
      continue;
    }

    const result = calculateMsbeScore(indicators);

    if (!result.valid) {
      issues.push(`substances[${i}]: ${result.diagnostics.issues.join(" ")}`);
      continue;
    }

    const contribution = result.msbeScore * exposureWeight;
    cfiBTotal += contribution;
    items.push({ index: i, msbeScore: result.msbeScore, exposureWeight, contribution });
  }

  return {
    valid: issues.length === 0,
    cfiBTotal,
    items,
    issues,
  };
}
