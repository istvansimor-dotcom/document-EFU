import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, ShieldAlert, Zap } from "lucide-react";
import Calculator from "../Calculator/Calculator";
import TheoryPanel from "../TheoryPanel/TheoryPanel";
import EfuSankey from "../Visualization/EfuSankey";
import { calculateRacfDeviation } from "../../engines/efu-engine";
import { getCaseStudyById } from "../../data/caseStudies";

export default function Dashboard() {
  const [currentCalculation, setCurrentCalculation] = useState({
    energy: 2500,
    labor: 8,
    maintenance: 0.5,
    energyEfu: 0.5,
    laborEfu: 8 / 24,
    maintenanceEfu: 0.5,
    totalEfu: 2500 / 5000 + 8 / 24 + 0.5,
    flr: 0,
    sustainable: true,
  });

  const parasitismAnalysis = useMemo(() => {
    const totalInput = Math.max(Number(currentCalculation.totalEFU ?? currentCalculation.totalEfu) || 0, 0.0001);
    const maintenance = Number(currentCalculation.maintenanceEFU ?? currentCalculation.maintenanceEfu ?? currentCalculation.maintenance) || 0;
    const laborEfu = Number(currentCalculation.laborEFU ?? currentCalculation.laborEfu) || 0;
    const usefulOutput = Math.max(totalInput - maintenance - laborEfu * 0.1, 0);
    const invested = Math.max(maintenance + laborEfu, 0.0001);
    // Prefer engine-computed mroi/flr from Calculator snapshot when available
    const mroiValue = Number.isFinite(currentCalculation.mroi) ? currentCalculation.mroi : usefulOutput / invested;
    const flrPercent = Number.isFinite(currentCalculation.flr) ? currentCalculation.flr : Math.max((totalInput - usefulOutput) / totalInput, 0) * 100;
    const maintenanceSharePercent = (maintenance / totalInput) * 100;

    if (totalInput <= 0.0001) {
      return {
        level: "Idle",
        isParasitic: false,
        message: "Varakozas az inputra",
        colorClass: "border-cyan-400 bg-cyan-400/10 text-cyan-300",
        icon: Zap,
        mroi: 0,
        flr: 0,
        maintenanceShare: 0,
      };
    }

    if (flrPercent > 20 || maintenanceSharePercent >= 35 || mroiValue < 1.2) {
      return {
        level: "Parasitic",
        isParasitic: true,
        message: `Metabolic Parasitism Detected | FLR ${flrPercent.toFixed(1)}% | Maintenance share ${maintenanceSharePercent.toFixed(1)}%`,
        colorClass: "border-red-500 bg-red-500/10 text-red-400",
        icon: ShieldAlert,
        mroi: mroiValue,
        flr: flrPercent,
        maintenanceShare: maintenanceSharePercent,
      };
    }

    if (flrPercent > 15 || maintenanceSharePercent >= 25 || mroiValue <= 1.5 || currentCalculation.sustainable === false) {
      return {
        level: "Warning",
        isParasitic: false,
        message: `Warning: FLR ${flrPercent.toFixed(1)}% | Maintenance share ${maintenanceSharePercent.toFixed(1)}%`,
        colorClass: "border-amber-500 bg-amber-500/10 text-amber-300",
        icon: AlertTriangle,
        mroi: mroiValue,
        flr: flrPercent,
        maintenanceShare: maintenanceSharePercent,
      };
    }

    return {
      level: "Sustainable",
      isParasitic: false,
      message: "System biophysically sound",
      colorClass: "border-emerald-400 bg-emerald-400/10 text-emerald-300",
      icon: CheckCircle,
      mroi: mroiValue,
      flr: flrPercent,
      maintenanceShare: maintenanceSharePercent,
    };
  }, [currentCalculation]);

  const selectedCaseMeta = useMemo(() => {
    const selectedCaseId = currentCalculation?.selectedCase;
    if (!selectedCaseId || selectedCaseId === "custom") {
      return null;
    }
    return getCaseStudyById(selectedCaseId);
  }, [currentCalculation]);

  const sankeyInput = useMemo(
    () => ({
      ...currentCalculation,
      flr: parasitismAnalysis.flr,
    }),
    [currentCalculation, parasitismAnalysis.flr],
  );

  const StatusIcon = parasitismAnalysis.icon;
  const totalForView = Number(currentCalculation.totalEFU ?? currentCalculation.totalEfu) || 0;
  const energyForView = Number(currentCalculation.energyEFU ?? currentCalculation.energyEfu) || 0;
  const laborForView = Number(currentCalculation.laborEFU ?? currentCalculation.laborEfu) || 0;
  const maintenanceForView = Number(currentCalculation.maintenanceEFU ?? currentCalculation.maintenanceEfu ?? currentCalculation.maintenance) || 0;
  const racfEquivalent = totalForView * 526;
  const racfDeviation = calculateRacfDeviation(racfEquivalent);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0e27]">
      <div className="flex-1 overflow-y-auto border-r border-cyan-400/10">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <Calculator onDataChange={setCurrentCalculation} />
        </motion.div>

        <div className="border-t border-cyan-400/10 p-8">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold uppercase tracking-widest text-cyan-300">
              <Activity size={20} />
              Metabolic Flow Analysis
            </h3>

            <motion.div
              animate={{ scale: parasitismAnalysis.isParasitic ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 1.6, repeat: parasitismAnalysis.isParasitic ? Infinity : 0 }}
              className={`flex items-center gap-2 rounded-full border px-4 py-1 ${parasitismAnalysis.colorClass}`}
            >
              <StatusIcon size={16} />
              <span className="text-xs font-bold">{`SYSTEM STATUS: ${parasitismAnalysis.level.toUpperCase()}`}</span>
            </motion.div>
          </div>

          <div className="mb-3 grid gap-3 md:grid-cols-5">
            <div className="rounded-lg border border-cyan-400/20 bg-slate-900/50 p-3 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-widest text-cyan-300/80">Energy EFU</p>
              <p className="font-mono text-lg text-cyan-200">{energyForView.toFixed(4)}</p>
            </div>
            <div className="rounded-lg border border-cyan-400/20 bg-slate-900/50 p-3 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-widest text-cyan-300/80">Labor EFU</p>
              <p className="font-mono text-lg text-cyan-200">{laborForView.toFixed(4)}</p>
            </div>
            <div className="rounded-lg border border-cyan-400/20 bg-slate-900/50 p-3 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-widest text-cyan-300/80">Maintenance</p>
              <p className="font-mono text-lg text-cyan-200">{maintenanceForView.toFixed(4)}</p>
            </div>
            <div className="rounded-lg border border-cyan-400/20 bg-slate-900/50 p-3 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-widest text-cyan-300/80">Total EFU</p>
              <p className="font-mono text-lg text-cyan-200">{totalForView.toFixed(4)}</p>
            </div>
            <div className="rounded-lg border border-cyan-400/20 bg-slate-900/50 p-3 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-widest text-cyan-300/80">RACF Delta</p>
              <p className="font-mono text-lg text-cyan-200">{racfDeviation.percentDeviation >= 0 ? "+" : ""}{racfDeviation.percentDeviation.toFixed(1)}%</p>
            </div>
          </div>

          {selectedCaseMeta && (
            <div className="mb-3 rounded-lg border border-cyan-400/25 bg-cyan-500/10 p-3 text-sm text-cyan-100">
              <p className="text-xs uppercase tracking-widest text-cyan-300/85">Loaded case study</p>
              <p className="mt-1 font-semibold">{selectedCaseMeta.label}</p>
            </div>
          )}

          <div className="h-72 rounded-xl border border-cyan-400/20 bg-[#0f1535] p-3">
            {totalForView > 0 ? <EfuSankey data={sankeyInput} /> : <div className="flex h-full items-center justify-center text-cyan-300/60">Sankey Diagram | Adj meg input adatokat</div>}
          </div>

          <div className="mt-4 rounded-lg border border-cyan-400/25 bg-slate-900/50 p-4 text-sm text-slate-200">
            <p className="font-semibold" style={{ color: "#e0e6ff" }}>{parasitismAnalysis.message}</p>
            <p className="mt-1 text-xs text-slate-300">MROI: {parasitismAnalysis.mroi.toFixed(3)} | FLR: {parasitismAnalysis.flr.toFixed(1)}% | Maintenance share: {parasitismAnalysis.maintenanceShare.toFixed(1)}% | RACF baseline: {racfDeviation.baseline}</p>
            <p className="mt-1 text-xs text-slate-300">RACF equivalent: {racfEquivalent.toFixed(2)} | Delta: {racfDeviation.absoluteDeviation.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <TheoryPanel currentCalculation={currentCalculation} />
    </div>
  );
}
