export function classifyCews({ mroi = 0, flr = 1 } = {}) {
  if (mroi < 1 || flr > 0.5) {
    return "critical";
  }

  if (mroi < 3 || flr > 0.3) {
    return "watch";
  }

  return "stable";
}