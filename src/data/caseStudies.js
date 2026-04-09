export const caseStudies = [
  {
    id: "italy-1880",
    label: "Italy Agriculture (1880)",
    era: "Traditional agrarian metabolism (1880)",
    technology_level: "low",
    description:
      "Traditional, labor-intensive agriculture with minimal fossil-based external inputs.",
    year: 1880,
    country: "Italy",
    sector: "Agriculture",
    energyKcal: 1850,
    laborHours: 13.5,
    maintenanceEfu: 0.18,
    notes: "Low external energy input, high human labor intensity.",
  },
  {
    id: "italy-2020",
    label: "Italy Agriculture (2020)",
    era: "Industrialized agro-tech metabolism (2020)",
    technology_level: "high",
    description:
      "Highly mechanized agriculture with strong external energy dependence and higher maintenance burden.",
    year: 2020,
    country: "Italy",
    sector: "Agriculture",
    energyKcal: 6100,
    laborHours: 4.2,
    maintenanceEfu: 1.95,
    notes: "High mechanization and embedded maintenance burden.",
  },
];

export const case_study_options = [
  { value: "custom", label: "Custom Input" },
  ...caseStudies.map(cs => ({
    value: cs.id,
    label: cs.label,
  })),
];

export function getCaseStudyById(id) {
  return caseStudies.find(cs => cs.id === id) || null;
}

export function getCaseStudyData(id) {
  return getCaseStudyById(id);
}
