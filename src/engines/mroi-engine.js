export function calculateMroi(deltaUsefulEfu, investedEfu) {
  if (!Number.isFinite(deltaUsefulEfu) || !Number.isFinite(investedEfu) || investedEfu <= 0) {
    return 0;
  }

  return deltaUsefulEfu / investedEfu;
}