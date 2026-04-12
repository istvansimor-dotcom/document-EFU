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

export const MSBE_CEWS_STATUS = {
  GREEN: "GREEN",
  AMBER: "AMBER",
  RED: "RED",
  CRITICAL: "CRITICAL",
};