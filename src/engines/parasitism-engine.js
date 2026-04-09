import { validateThermodynamicFeasibility } from "./thermo-validator.js";

const DEFAULT_WEIGHTS = {
  flr: 0.45,
  mroi: 0.35,
  crossScalePressure: 0.2,
};

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function normalizeMroiPenalty(mroi) {
  if (!Number.isFinite(mroi)) {
    return 1;
  }

  if (mroi >= 3) {
    return 0;
  }

  if (mroi <= 0) {
    return 1;
  }

  return clamp((3 - mroi) / 3);
}

export function calculateParasitismIndex(input = {}, options = {}) {
  const validation = validateThermodynamicFeasibility(input);

  if (!validation.valid) {
    return {
      valid: false,
      parasitismIndex: null,
      classification: "invalid",
      diagnostics: validation,
    };
  }

  const weights = { ...DEFAULT_WEIGHTS, ...(options.weights || {}) };
  const normalizedFlr = validation.normalized.flr ?? 0;
  const normalizedMroiPenalty = normalizeMroiPenalty(validation.normalized.mroi);
  const crossScalePressure = clamp(input.crossScalePressure ?? 0.5);

  const parasitismIndex =
    normalizedFlr * weights.flr +
    normalizedMroiPenalty * weights.mroi +
    crossScalePressure * weights.crossScalePressure;

  return {
    valid: true,
    parasitismIndex,
    classification: classifyParasitism(parasitismIndex),
    components: {
      flrPressure: normalizedFlr,
      mroiPenalty: normalizedMroiPenalty,
      crossScalePressure,
    },
    diagnostics: validation,
    note:
      "This is a first-pass Giampietro-aligned scaffold: cross-scale parasitism must later be grounded in L1-L3 metabolic constraints and externalization data.",
  };
}

export function classifyParasitism(index) {
  if (!Number.isFinite(index)) {
    return "invalid";
  }

  if (index >= 0.66) {
    return "parasitic";
  }

  if (index >= 0.33) {
    return "transitional";
  }

  return "regenerative";
}