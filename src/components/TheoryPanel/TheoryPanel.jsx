import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronDown, Zap } from "lucide-react";
import historyMarkdown from "../../../docs/history-of-efu.md?raw";

function inferTitle(paragraph, index) {
  if (/Georgescu-Roegen/i.test(paragraph)) return "Nicholas Georgescu-Roegen";
  if (/Giampietro|MuSIASEM/i.test(paragraph)) return "Giampietro es MuSIASEM";
  if (/entropy|entrop/i.test(paragraph)) return "Entropia es gazdasag";
  if (/cross-scale|scale|szintek|hierarch/i.test(paragraph)) return "Skalafuggo elemzes";
  return `Kulcspont ${index + 1}`;
}

function extractKeyPoints(markdown) {
  const paragraphs = markdown
    .split("\n\n")
    .map(p => p.replace(/^#\s+.*/gm, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 6);

  return paragraphs.map((text, index) => ({
    id: `history-${index}`,
    title: inferTitle(text, index),
    content: text,
  }));
}

export default function TheoryPanel({ currentCalculation }) {
  const [expanded, setExpanded] = useState("axiom");

  const sections = useMemo(() => {
    const historySections = extractKeyPoints(historyMarkdown);
    return [
      {
        id: "axiom",
        title: "EFU Axioma",
        description: "1 EFU = 20 kg/nap",
        content:
          "Az emberi napi anyagcsere univerzalis mertekegysege. Ez az osszes EFU-szamitas kozos referenciapontja.",
      },
      ...historySections,
    ];
  }, []);

  return (
    <aside className="flex h-screen w-full max-w-sm flex-col overflow-y-auto border-r border-cyan-400/30 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-5">
      <div className="mb-6">
        <h2 className="mb-1 flex items-center gap-2 text-xl font-semibold text-cyan-300">
          <BookOpen size={20} />
          Theory Panel
        </h2>
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-300/80">Modul 000.3</p>
      </div>

      <div className="mb-5 rounded-lg border border-emerald-300/30 bg-emerald-500/10 p-4">
        <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-emerald-300">
          <Zap size={14} />
          Kiemelt axioma
        </p>
        <p className="font-mono text-lg text-cyan-200">1 EFU = 20 kg/nap</p>
      </div>

      {currentCalculation ? (
        <div className="mb-6 rounded-lg border border-cyan-300/30 bg-cyan-500/10 p-4 text-sm text-slate-200">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-200">Aktiv kontextus</p>
          <p>
            Energia: <span className="font-mono text-cyan-300">{currentCalculation.energyKcal?.toFixed(2)} kcal</span>
          </p>
          <p>
            Munkaero: <span className="font-mono text-emerald-300">{currentCalculation.laborHours?.toFixed(2)} h</span>
          </p>
          <p>
            Osszes EFU: <span className="font-mono text-cyan-200">{currentCalculation.totalEfu?.toFixed(3)}</span>
          </p>
        </div>
      ) : null}

      <div className="space-y-3">
        {sections.map(section => {
          const isOpen = expanded === section.id;
          return (
            <motion.div key={section.id} layout className="rounded-lg border border-cyan-500/25 bg-slate-900/70">
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : section.id)}
                className="flex w-full items-center justify-between p-3 text-left"
              >
                <div>
                  <p className="text-sm font-medium text-cyan-200">{section.title}</p>
                  {section.description ? <p className="mt-1 text-xs text-emerald-300">{section.description}</p> : null}
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={16} className="text-emerald-300" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-cyan-500/20 p-3 text-sm leading-relaxed text-slate-200">{section.content}</div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-auto border-t border-cyan-400/10 pt-8">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] uppercase tracking-tighter text-cyan-300/50">
            Reference: Zenodo DOI 10.5281/zenodo.18888082
          </p>
          <p className="text-[10px] uppercase tracking-tighter text-emerald-300/50">
            EFU System v5.1 | (c) 2026 I. Simor
          </p>
        </div>
      </div>
    </aside>
  );
}
