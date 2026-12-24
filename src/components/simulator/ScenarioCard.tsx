import Link from "next/link";
import {
  Disc,
  Wrench,
  BatteryCharging,
  Car,
  AlertTriangle,
  CircleCheck,
  ChevronRight,
} from "lucide-react";
import type { ScenarioCategory, SimulatorScenarioPublic } from "@/types/simulator";
import { EtiquetaEstado } from "@/components/ui/EtiquetaEstado";
import { Ficha } from "@/components/ui/Ficha";

const CATEGORY_META: Record<ScenarioCategory, { label: string; icon: typeof Wrench }> = {
  frenos: { label: "Frenos", icon: Disc },
  afinacion: { label: "Afinación", icon: Wrench },
  bateria: { label: "Batería", icon: BatteryCharging },
  suspension: { label: "Suspensión", icon: Car },
  "check-engine": { label: "Check Engine", icon: AlertTriangle },
};

interface ScenarioCardProps {
  scenario: SimulatorScenarioPublic;
  completed?: boolean;
}

/** Una fila del tablero del simulador. En dos columnas, la que queda sola va a lo ancho. */
export function ScenarioCard({ scenario, completed }: ScenarioCardProps) {
  const meta = CATEGORY_META[scenario.category];

  return (
    <Link
      href={`/simulador/${scenario.id}`}
      className="fila content-start gap-x-3.5 px-4 py-[18px] focus-visible:rounded-[14px] md:p-6 md:last:odd:col-span-2"
    >
      <Ficha icono={meta.icon} tono="adorno" />
      <div className="min-w-0 flex-1 basis-36">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <p className="text-apoyo text-tinta-suave">
            {meta.label} · {scenario.difficulty}
          </p>
          {completed && (
            <EtiquetaEstado tono="bien" icono={CircleCheck}>
              Practicado
            </EtiquetaEstado>
          )}
        </div>
        <h2 className="mt-1.5 text-fila text-principal-fuerte">{scenario.title}</h2>
        <p className="mt-0.5 text-apoyo text-tinta-suave">
          {scenario.carModel} · {scenario.workshopType}
        </p>
      </div>

      <div className="mt-2.5 min-w-0 basis-full lg:pl-[3.875rem]">
        <p className="max-w-[62ch] text-cuerpo">{scenario.symptom}</p>
        <div className="mt-3 border-t border-borde pt-3 text-apoyo">
          <p className="max-w-[62ch]">
            <strong className="font-bold">Cotización inicial: </strong>
            {scenario.initialQuoteSummary}
          </p>
        </div>
        <span className="mt-2 flex min-h-7 items-center justify-between gap-2 text-cuerpo font-bold text-principal lg:justify-start">
          <span className="min-w-0">{completed ? "Volver a practicar" : "Entrar al taller"}</span>
          <ChevronRight className="fila-flecha h-5 w-5 shrink-0" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
