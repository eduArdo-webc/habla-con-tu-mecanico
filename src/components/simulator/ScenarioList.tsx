"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Wrench, Shuffle, CheckCircle2 } from "lucide-react";
import { progressRepository } from "@/lib/storage/progress";
import { ScenarioCard } from "@/components/simulator/ScenarioCard";
import type { SimulatorScenarioPublic } from "@/types/simulator";

export function ScenarioList({ scenarios }: { scenarios: SimulatorScenarioPublic[] }) {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setCompletedIds(progressRepository.getState().completedScenarios);
    sync();
    window.addEventListener("hctm-progress-updated", sync);
    return () => window.removeEventListener("hctm-progress-updated", sync);
  }, []);

  function openRandomScenario() {
    const pick = scenarios[Math.floor(Math.random() * scenarios.length)];
    router.push(`/simulador/${pick.id}`);
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Visita al taller simulada · 5 casos realistas
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Practica antes de enfrentarte al taller real
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              En algunos escenarios el mecánico es completamente honesto; en otros intenta meter
              refacciones innecesarias o cobrar mano de obra doble. Haz preguntas, decide qué
              autorizar y recibe retroalimentación personalizada.
            </p>
          </div>

          <button
            type="button"
            onClick={openRandomScenario}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            Escenario sorpresa
          </button>
        </div>

        <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Escenarios practicados: {completedIds.length} de {scenarios.length}
        </div>
      </header>

      <section aria-label="Escenarios disponibles" className="grid gap-4 sm:grid-cols-2">
        {scenarios.map((scenario) => (
          <ScenarioCard
            key={scenario.id}
            scenario={scenario}
            completed={completedIds.includes(scenario.id)}
          />
        ))}
      </section>
    </div>
  );
}
