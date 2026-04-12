// EFU SYSTEM — 600.4 v1.0
// ERT: Ökoszisztéma-reziliencia küszöbök (Ecosystem Resilience Thresholds)
// Ontológia + Computational Module | FC-APPROVED | Simor István | 2026.04.12
//
// Position in the 600-series chain:
//   600.2 MSBE (molecular input) ─┐
//   600.3 BCD  (cycle input)     ─┴→ 600.4 ERT (system-level output) → 600.7 SBE trigger
//                                                    ↓
//                                           900.1 CDS/CEWS monitoring

import { ERT_WEIGHTS, ERT_THRESHOLDS, CEWS_STATUS } from "../data/constants.js";

/**
 * Validate and normalise raw ERT indicator inputs.
 *
 * All score components must be pre-normalised to ∈ [0,1] by the caller:
 *   keystoneDeclineNorm  – K1: fractional decline of keystone species population toward
 *                              functional threshold (0 = no decline, 1 = collapsed)
 *   serviceLossNorm      – K2: fractional loss of ecosystem services vs. pre-industrial
 *                              reference (0 = no loss, 1 = total loss)
 *   recoveryTimeNorm     – K3: normalised recovery time; 1.0 represents ≥100 years
 *                              (human planning horizon). Use min(1, years / 100).
 *   alternativeStateFlag – K4: 0/false = no documented state transition;
 *                              1/true  = alternative stable state documented
 *
 * @param {object} indicators
 * @param {number} indicators.keystoneDeclineNorm  – K1, ∈ [0,1]
 * @param {number} indicators.serviceLossNorm      – K2, ∈ [0,1]
 * @param {number} indicators.recoveryTimeNorm     – K3, ∈ [0,1]
 * @param {number|boolean} indicators.alternativeStateFlag – K4: 0/false or 1/true
 * @returns {{ valid: boolean, issues: string[], normalized: object }}
 */
export function validateErtIndicators(indicators = {}) {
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

  const keystoneDeclineNorm = checkNorm(indicators.keystoneDeclineNorm, "keystoneDeclineNorm");
  const serviceLossNorm = checkNorm(indicators.serviceLossNorm, "serviceLossNorm");
  const recoveryTimeNorm = checkNorm(indicators.recoveryTimeNorm, "recoveryTimeNorm");

  let alternativeStateFlag;
  const rawFlag = indicators.alternativeStateFlag;
  if (rawFlag === true || rawFlag === 1) {
    alternativeStateFlag = 1;
  } else if (rawFlag === false || rawFlag === 0) {
    alternativeStateFlag = 0;
  } else {
    issues.push(
      "alternativeStateFlag must be 0/false (no documented transition) or 1/true (alternative stable state documented)."
    );
    alternativeStateFlag = null;
  }

  return {
    valid: issues.length === 0,
    issues,
    normalized: { keystoneDeclineNorm, serviceLossNorm, recoveryTimeNorm, alternativeStateFlag },
  };
}

/**
 * Calculate ERT_score from normalised indicators.
 *
 * Formula (600.4 v1.0):
 *   ERT_score = 0.35×keystone_decline + 0.35×service_loss
 *             + 0.20×recovery_time    + 0.10×alternative_state_flag
 *
 * @param {object} indicators – raw ERT indicators (see validateErtIndicators)
 * @param {object} [options]
 * @param {object} [options.weights] – override default weights (must still sum to 1.0)
 * @returns {{ valid: boolean, ertScore: number|null, classification: string, cewsStatus: string,
 *             precautionaryZone: boolean, sbe3Activated: boolean,
 *             pipelineOutputs: object|null, diagnostics: object }}
 */
export function calculateErtScore(indicators = {}, options = {}) {
  const validation = validateErtIndicators(indicators);

  if (!validation.valid) {
    return {
      valid: false,
      ertScore: null,
      classification: "invalid",
      cewsStatus: null,
      precautionaryZone: false,
      sbe3Activated: false,
      pipelineOutputs: null,
      diagnostics: validation,
    };
  }

  const weights = { ...ERT_WEIGHTS, ...(options.weights || {}) };
  const { keystoneDeclineNorm, serviceLossNorm, recoveryTimeNorm, alternativeStateFlag } =
    validation.normalized;

  const ertScore =
    weights.keystoneDecline * keystoneDeclineNorm +
    weights.serviceLoss * serviceLossNorm +
    weights.recoveryTime * recoveryTimeNorm +
    weights.alternativeState * alternativeStateFlag;

  const classification = classifyErt(ertScore);
  const { cewsStatus, precautionaryZone, sbe3Activated } = triggerErtCews(ertScore);
  const pipelineOutputs = mapErtToPipeline(validation.normalized);

  return {
    valid: true,
    ertScore,
    classification,
    cewsStatus,
    precautionaryZone,
    sbe3Activated,
    pipelineOutputs,
    diagnostics: validation,
  };
}

/**
 * Classify ERT score into a human-readable category.
 *
 * @param {number} score – ERT_score ∈ [0,1]
 * @returns {string}
 */
export function classifyErt(score) {
  if (!Number.isFinite(score)) return "invalid";
  if (score >= ERT_THRESHOLDS.critical) return "critical";
  if (score >= ERT_THRESHOLDS.red) return "red";
  if (score >= ERT_THRESHOLDS.amber) return "amber";
  if (score >= ERT_THRESHOLDS.precautionary) return "precautionary";
  return "green";
}

/**
 * Determine CEWS status and SBE#3 activation from ERT_score.
 *
 * Trigger table (600.4 §600.4.5):
 *   < 0.40  → GREEN           (routine monitoring; resilience nominal)
 *   ≥ 0.40  → PRECAUTIONARY   (intervention window open; 600.4 → 900.1 signal)
 *   ≥ 0.50  → AMBER           (SBE#3 activated – 600.7 SBE L1)
 *   ≥ 0.70  → RED             (SBE#3 confirmed – 600.7 SBE L2–L3 + 900.1 CEWS alert)
 *   ≥ 0.85  → CRITICAL        (CEWS IMMEDIATE – tipping point likely crossed)
 *
 * sbe3Activated is true when score ≥ 0.50 (amber or above).
 *
 * @param {number} ertScore
 * @returns {{ cewsStatus: string, precautionaryZone: boolean, sbe3Activated: boolean }}
 */
export function triggerErtCews(ertScore) {
  if (!Number.isFinite(ertScore)) {
    return { cewsStatus: CEWS_STATUS.GREEN, precautionaryZone: false, sbe3Activated: false };
  }

  const precautionaryZone = ertScore >= ERT_THRESHOLDS.precautionary && ertScore < ERT_THRESHOLDS.amber;
  const sbe3Activated = ertScore >= ERT_THRESHOLDS.amber;

  if (ertScore >= ERT_THRESHOLDS.critical) {
    return { cewsStatus: CEWS_STATUS.CRITICAL, precautionaryZone: false, sbe3Activated: true };
  }
  if (ertScore >= ERT_THRESHOLDS.red) {
    return { cewsStatus: CEWS_STATUS.RED, precautionaryZone: false, sbe3Activated: true };
  }
  if (ertScore >= ERT_THRESHOLDS.amber) {
    return { cewsStatus: CEWS_STATUS.AMBER, precautionaryZone: false, sbe3Activated: true };
  }
  if (ertScore >= ERT_THRESHOLDS.precautionary) {
    return { cewsStatus: CEWS_STATUS.GREEN, precautionaryZone: true, sbe3Activated: false };
  }

  return { cewsStatus: CEWS_STATUS.GREEN, precautionaryZone: false, sbe3Activated: false };
}

/**
 * Map ERT normalised indicators to 600-pipeline outputs.
 *
 * The ERT module feeds the 600.7 SBE trigger, 900.1 CEWS, and the
 * precautionary intervention window signal.
 *
 * Formulas (600.4 §600.4.5):
 *   SBE  = min(1, 0.5×keystone_decline + 0.5×service_loss)          → 600.7 SBE trigger
 *   CEWS = min(1, 0.6×recovery_time    + 0.4×alternative_state_flag) → 900.1 CDS/CEWS
 *   EI   = min(1, 0.5×service_loss     + 0.5×keystone_decline)       → intervention urgency
 *
 * @param {{ keystoneDeclineNorm, serviceLossNorm, recoveryTimeNorm, alternativeStateFlag }} normalized
 * @returns {{ sbe: number, cews: number, ei: number }}
 */
export function mapErtToPipeline({ keystoneDeclineNorm, serviceLossNorm, recoveryTimeNorm, alternativeStateFlag }) {
  const sbe = Math.min(1.0, 0.5 * keystoneDeclineNorm + 0.5 * serviceLossNorm);
  const cews = Math.min(1.0, 0.6 * recoveryTimeNorm + 0.4 * alternativeStateFlag);
  const ei = Math.min(1.0, 0.5 * serviceLossNorm + 0.5 * keystoneDeclineNorm);

  return {
    sbe,   // SBE trigger magnitude → 600.7
    cews,  // CEWS urgency signal → 900.1 CDS/CEWS
    ei,    // Ecosystem Intervention urgency
  };
}
