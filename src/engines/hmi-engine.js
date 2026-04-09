export function calculateHmi({ laborHours = 0, coordinationHours = 0, intensity = 1 } = {}) {
  return (laborHours + coordinationHours) * intensity;
}