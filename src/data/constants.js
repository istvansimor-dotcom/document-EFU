export const EFU_BASE_KWH = 876;

export const DEFAULT_THRESHOLDS = {
  flrWarning: 0.3,
  flrCritical: 0.5,
  mroiMinimum: 1,
  mroiRegenerative: 3,
};

// MSBE 600.2 v1.0 — Molecular System Boundary Events
export const MSBE_WEIGHTS = {
  halfLife: 0.30,
  baf: 0.35,
  toxicity: 0.25,
  novelty: 0.10,
};

export const MSBE_THRESHOLDS = {
  amber: 0.40,
  red: 0.70,
  critical: 0.90,
  precautionaryBaf: 0.6,
};

// Shared CEWS status constants (used by both 600.2 MSBE and 600.3 BCD)
export const CEWS_STATUS = {
  GREEN: "GREEN",
  AMBER: "AMBER",
  RED: "RED",
  CRITICAL: "CRITICAL",
};

// BCD 600.3 v1.0 — Biogeochemical Cycle Damage
export const BCD_THRESHOLDS = {
  amber: 0.35,
  red: 0.65,
  critical: 0.85,
  synergyMultiplier: 1.5,
  synergyMinCycles: 2,
  synergyScoreThreshold: 0.55,
  totalCycles: 5, // C, N, P, H₂O, O₂
};

// ERT 600.4 v1.0 — Ecosystem Resilience Thresholds
export const ERT_WEIGHTS = {
  keystoneDecline: 0.35,   // K1 – keystone species population below functional threshold
  serviceLoss: 0.35,       // K2 – ecosystem service sustained measurable decline
  recoveryTime: 0.20,      // K3 – recovery time > 100-year planning horizon
  alternativeState: 0.10,  // K4 – documented transition to alternative stable state
};

export const ERT_THRESHOLDS = {
  precautionary: 0.40,  // precautionary zone: resilience declining but still reversible
  amber: 0.50,          // SBE#3 activated – 600.7 SBE L1
  red: 0.70,            // SBE#3 confirmed – 600.7 SBE L2–L3 + 900.1 CEWS alert
  critical: 0.85,       // CEWS IMMEDIATE – tipping point likely crossed
};