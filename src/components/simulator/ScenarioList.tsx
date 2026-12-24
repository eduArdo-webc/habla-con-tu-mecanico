"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, CircleCheck } from "lucide-react";
import { progressRepository } from "@/lib/storage/progress";
import { ScenarioCard } from "@/components/simulator/ScenarioCard";
import { CabeceraMuro } from "@/components/ui/Muro";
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
    <div className="space-y-9 md:space-y-[52px]">
      <CabeceraMuro
        etiqueta="Visita al taller simulada · 5 casos realistas"
        titulo="Practica antes de enfrentarte al taller real"
        texto="En algunos escenarios el mecánico es completamente honesto; en otros intenta meter refacciones innecesarias o cobrar mano de obra doble. Haz preguntas, decide qué autorizar y recibe retroalimentación personalizada."
        accion={
          <>
            <button type="button" onClick={openRandomScenario} className="btn-principal">
              <Shuffle className="h-5 w-5 shrink-0" aria-hidden="true" />
              Escenario sorpresa
            </button>
            <p className="flex items-center gap-2 text-cuerpo font-semibold md:ml-3">
              <CircleCheck className="h-5 w-5 shrink-0 text-principal-fuerte" aria-hidden="true" />
              <span className="min-w-0">
                Escenarios practicados: {completedIds.length} de {scenarios.length}
              </span>
            </p>
          </>
        }
      />

      <section
        aria-label="Escenarios disponibles"
        className="grid gap-0.5 overflow-hidden rounded-panel border-2 border-principal bg-principal md:grid-cols-2"
      >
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
