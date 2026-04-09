const EPSILON = 1e-9;

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function normalizeRate(rate, name, issues) {
  if (!isFiniteNumber(rate)) {
    issues.push(`${name} must be a finite number.`);
    return null;
  }

  if (rate >= 0 && rate <= 1) {
    return rate;
  }

  if (rate >= 0 && rate <= 100) {
    return rate / 100;
  }

  issues.push(`${name} must be between 0 and 1 or 0 and 100.`);
  return null;
}

export function validateThermodynamicFeasibility(state = {}) {
  const issues = [];
  const warnings = [];

  const totalInput = state.totalInput;
  const usefulOutput = state.usefulOutput;
  const investedEnergy = state.investedEnergy;
  const flr = state.flr;
  const mroi = state.mroi;

  if (!isFiniteNumber(totalInput) || totalInput < 0) {
    issues.push("totalInput must be a finite non-negative number.");
  }

  if (!isFiniteNumber(usefulOutput) || usefulOutput < 0) {
    issues.push("usefulOutput must be a finite non-negative number.");
  }

  if (!isFiniteNumber(investedEnergy) || investedEnergy < 0) {
    issues.push("investedEnergy must be a finite non-negative number.");
  }

  const normalizedFlr = flr === undefined ? null : normalizeRate(flr, "FLR", issues);

  if (issues.length === 0) {
    if (usefulOutput - totalInput > EPSILON) {
      issues.push("usefulOutput cannot exceed totalInput. This violates conservation constraints.");
    }

    if (normalizedFlr !== null) {
      const impliedLosses = totalInput * normalizedFlr;
      const actualLosses = totalInput - usefulOutput;

      if (Math.abs(impliedLosses - actualLosses) > Math.max(totalInput, 1) * 0.05) {
        warnings.push("FLR is materially inconsistent with the current input-output balance.");
      }
    }

    if (isFiniteNumber(mroi) && investedEnergy <= EPSILON && Math.abs(mroi) > EPSILON) {
      issues.push("MROI cannot be non-zero when investedEnergy is zero.");
    }

    if (isFiniteNumber(mroi) && mroi < 0) {
      warnings.push("Negative MROI indicates a strongly parasitic or collapsing metabolic configuration.");
    }
  }

  return {
    valid: issues.length === 0,
    issues,
    warnings,
    normalized: {
      totalInput: isFiniteNumber(totalInput) ? totalInput : null,
      usefulOutput: isFiniteNumber(usefulOutput) ? usefulOutput : null,
      investedEnergy: isFiniteNumber(investedEnergy) ? investedEnergy : null,
      flr: normalizedFlr,
      mroi: isFiniteNumber(mroi) ? mroi : null,
    },
  };
}

export function assertThermodynamicFeasibility(state = {}) {
  const validation = validateThermodynamicFeasibility(state);

  if (!validation.valid) {
    throw new Error(validation.issues.join(" "));
  }

  return validation;
}