import React, { useEffect, useMemo, useState } from "react";
import { case_study_options, getCaseStudyData } from "../../data/caseStudies";
import { calculateMroi } from "../../engines/mroi-engine";
import { Cpu, Leaf } from "lucide-react";

const KCAL_PER_EFU = 2000;
const JOULE_PER_EFU = 8368000;
const LABOR_HOURS_PER_EFU = 24;

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildConversionSnapshot({ selectedCase, energyValue, energyUnit, laborHours, maintenanceEfu, caseStudyMeta = null }) {
  const energy = toNumber(energyValue);
  const labor = toNumber(laborHours);
  const maintenance = toNumber(maintenanceEfu);

  const energyKcal = energyUnit === "kcal" ? energy : energy / 4184;
  const energyEfu = energyUnit === "kcal" ? energy / KCAL_PER_EFU : energy / JOULE_PER_EFU;
  const laborEfu = labor / LABOR_HOURS_PER_EFU;
  const totalEfu = energyEfu + laborEfu + maintenance;

  // MROI + FLR — computed via mroi-engine (idempotent, same formula as Dashboard)
  const usefulOutput = Math.max(totalEfu - maintenance - laborEfu * 0.1, 0);
  const invested = Math.max(maintenance + laborEfu, 0.0001);
  const mroi = calculateMroi(usefulOutput, invested);
  const flr = totalEfu > 0 ? Math.max((totalEfu - usefulOutput) / totalEfu * 100, 0) : 0;

  return {
    selectedCase,
    caseStudyMeta,
    energy: energyKcal,
    labor,
    maintenance,
    energyInput: energy,
    energyUnit,
    energyKcal,
    energyEfu,
    energyEFU: energyEfu,
    laborHours: labor,
    laborEfu,
    laborEFU: laborEfu,
    maintenanceEfu: maintenance,
    maintenanceEFU: maintenance,
    totalEfu,
    totalEFU: totalEfu,
    mroi,
    flr,
  };
}

export default function Calculator({ onCalculationChange, onDataChange }) {
  const [selectedCase, setSelectedCase] = useState("custom");
  const [energyValue, setEnergyValue] = useState(2500);
  const [energyUnit, setEnergyUnit] = useState("kcal");
  const [laborHours, setLaborHours] = useState(8);
  const [maintenanceEfu, setMaintenanceEfu] = useState(0.5);
  const [selectedCaseData, setSelectedCaseData] = useState(null);

  const handleCaseStudyChange = event => {
    const nextCaseId = event.target.value;
    setSelectedCase(nextCaseId);

    if (nextCaseId === "custom") {
      setSelectedCaseData(null);
      const immediateSnapshot = buildConversionSnapshot({
        selectedCase: nextCaseId,
        energyValue,
        energyUnit,
        laborHours,
        maintenanceEfu,
        caseStudyMeta: null,
      });
      onCalculationChange?.(immediateSnapshot);
      onDataChange?.(immediateSnapshot);
      return;
    }

    const study = getCaseStudyData(nextCaseId);
    if (!study) {
      setSelectedCaseData(null);
      return;
    }

    const nextEnergyUnit = "kcal";
    const nextEnergyValue = study.energyKcal;
    const nextLaborHours = study.laborHours;
    const nextMaintenance = study.maintenanceEfu;

    setSelectedCaseData(study);
    setEnergyUnit(nextEnergyUnit);
    setEnergyValue(nextEnergyValue);
    setLaborHours(nextLaborHours);
    setMaintenanceEfu(nextMaintenance);

    const immediateSnapshot = buildConversionSnapshot({
      selectedCase: nextCaseId,
      energyValue: nextEnergyValue,
      energyUnit: nextEnergyUnit,
      laborHours: nextLaborHours,
      maintenanceEfu: nextMaintenance,
      caseStudyMeta: study,
    });

    onCalculationChange?.(immediateSnapshot);
    onDataChange?.(immediateSnapshot);
  };

  const conversion = useMemo(() => {
    return buildConversionSnapshot({
      selectedCase,
      energyValue,
      energyUnit,
      laborHours,
      maintenanceEfu,
      caseStudyMeta: selectedCaseData,
    });
  }, [energyValue, energyUnit, laborHours, maintenanceEfu, selectedCase, selectedCaseData]);

  useEffect(() => {
    onCalculationChange?.(conversion);
    onDataChange?.(conversion);
  }, [conversion, onCalculationChange, onDataChange]);

  return (
    <section className="rounded-xl border border-cyan-400/30 bg-slate-900/60 p-5">
      <h3 className="mb-4 text-lg font-semibold text-cyan-200">EFU Calculator</h3>

      <div className="mb-5 rounded-lg border border-cyan-400/30 bg-gradient-to-r from-cyan-500/10 to-sky-500/10 p-4">
        <label className="text-sm font-medium tracking-wide text-cyan-100">
          Case Study Select
          <select
            value={selectedCase}
            onChange={handleCaseStudyChange}
            className="mt-2 w-full rounded-md border border-cyan-300/50 bg-slate-950/90 px-3 py-2 text-cyan-100 shadow-[0_0_0_1px_rgba(34,211,238,0.15)] outline-none transition focus:border-cyan-200 focus:shadow-[0_0_18px_rgba(34,211,238,0.22)]"
          >
            {case_study_options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-xs text-cyan-300/90">
          Valassz idoszakot, es a csuszkak automatikusan a mintadataokra allnak.
        </p>

        {selectedCaseData && (
          <div className="mt-3 rounded-md border border-cyan-400/25 bg-slate-950/70 p-3">
            <div className="flex items-center gap-2 text-cyan-100">
              {selectedCaseData.technology_level === "high" ? <Cpu size={15} /> : <Leaf size={15} />}
              <p className="text-xs uppercase tracking-wider text-cyan-300">{selectedCaseData.era}</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{selectedCaseData.description}</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <label className="text-sm text-slate-200">
            Energia bevitel (Input Energy)
            <input
              type="range"
              min="0"
              max="10000"
              step="50"
              value={energyValue}
              onChange={e => setEnergyValue(e.target.value)}
              className="mt-2 w-full accent-cyan-400"
            />
            <input
              type="number"
              min="0"
              value={energyValue}
              onChange={e => setEnergyValue(e.target.value)}
              className="mt-1 w-full rounded-md border border-cyan-500/40 bg-slate-950 px-3 py-2 font-mono text-cyan-100 outline-none focus:border-cyan-300"
              placeholder="kcal vagy joule"
            />
          </label>
          <label className="text-sm text-slate-200">
            Egyseg
            <select
              value={energyUnit}
              onChange={e => setEnergyUnit(e.target.value)}
              className="mt-1 w-full rounded-md border border-cyan-500/40 bg-slate-950 px-3 py-2 text-cyan-100 outline-none focus:border-cyan-300"
            >
              <option value="kcal">kcal</option>
              <option value="joule">joule</option>
            </select>
          </label>
        </div>
        <p className="text-xs text-emerald-300">Valos ideju konverzio: {conversion.energyEfu.toFixed(4)} EFU</p>

        <div>
          <label className="text-sm text-slate-200">
            Human Labor (ora)
            <input
              type="range"
              min="0"
              max="24"
              step="0.1"
              value={laborHours}
              onChange={e => setLaborHours(e.target.value)}
              className="mt-2 w-full accent-emerald-400"
            />
            <input
              type="number"
              min="0"
              value={laborHours}
              onChange={e => setLaborHours(e.target.value)}
              className="mt-1 w-full rounded-md border border-cyan-500/40 bg-slate-950 px-3 py-2 font-mono text-cyan-100 outline-none focus:border-cyan-300"
              placeholder="ora"
            />
          </label>
          <p className="mt-1 text-xs text-emerald-300">Valos ideju konverzio: {conversion.laborEfu.toFixed(4)} EFU</p>
        </div>

        <div>
          <label className="text-sm text-slate-200">
            Fenntartasi koltseg (Maintenance, EFU)
            <input
              type="range"
              min="0"
              max="5"
              step="0.01"
              value={maintenanceEfu}
              onChange={e => setMaintenanceEfu(e.target.value)}
              className="mt-2 w-full accent-amber-400"
            />
            <input
              type="number"
              min="0"
              value={maintenanceEfu}
              onChange={e => setMaintenanceEfu(e.target.value)}
              className="mt-1 w-full rounded-md border border-cyan-500/40 bg-slate-950 px-3 py-2 font-mono text-cyan-100 outline-none focus:border-cyan-300"
              placeholder="EFU"
            />
          </label>
          <p className="mt-1 text-xs text-emerald-300">Valos ideju konverzio: {conversion.maintenanceEfu.toFixed(4)} EFU</p>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-3">
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-300">Osszesitett EFU</p>
        <p className="mt-1 font-mono text-xl text-cyan-100">{conversion.totalEfu.toFixed(4)} EFU</p>
      </div>

    </section>
  );
}
