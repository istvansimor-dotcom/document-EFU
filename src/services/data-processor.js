export function groupScenarioData(rows = []) {
  return rows.reduce(
    (accumulator, row) => {
      const key = row.scenario || "unassigned";
      accumulator[key] = accumulator[key] || [];
      accumulator[key].push(row);
      return accumulator;
    },
    {}
  );
}