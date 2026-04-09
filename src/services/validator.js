export function requireFields(payload, fields = []) {
  const missing = fields.filter((field) => payload[field] === undefined || payload[field] === null);
  return {
    valid: missing.length === 0,
    missing,
  };
}