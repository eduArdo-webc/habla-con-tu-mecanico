import Link from "next/link";
import {
  Disc,
  Wrench,
  BatteryCharging,
  Car,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { ScenarioCategory, SimulatorScenarioPublic } from "@/types/simulator";

const CATEGORY_META: Record<
  ScenarioCategory,
  { label: string; icon: typeof Wrench; badgeClass: string }
> = {
  frenos: {
    label: "Frenos",
    icon: Disc,
    badgeClass: "bg-red-50 text-red-700 border-red-200",
  },
  afinacion: {
    label: "Afinación",
    icon: Wrench,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  bateria: {
    label: "Batería",
    icon: BatteryCharging,
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  suspension: {
    label: "Suspensión",
    icon: Car,
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  "check-engine": {
    label: "Check Engine",
    icon: AlertTriangle,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

interface ScenarioCardProps {
  scenario: SimulatorScenarioPublic;
  completed?: boolean;
}

export function ScenarioCard({ scenario, completed }: ScenarioCardProps) {
  const meta = CATEGORY_META[scenario.category];
  const Icon = meta.icon;

  return (
    <Link
      href={`/simulador/${scenario.id}`}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${
        completed
          ? "border-emerald-200 hover:border-emerald-400"
          : "border-slate-200 hover:border-blue-300"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {meta.label} · {scenario.difficulty}
          </span>

          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Practicado
            </span>
          )}
        </div>

        <h2 className="mt-3.5 text-lg font-bold text-slate-900 group-hover:text-blue-700">
          {scenario.title}
        </h2>
        <p className="mt-1 text-xs font-semibold text-slate-500">
          {scenario.carModel} · {scenario.workshopType}
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{scenario.symptom}</p>

        <div className="mt-3.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          <strong className="font-bold text-slate-900">Cotización inicial: </strong>
          {scenario.initialQuoteSummary}
        </div>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">
        {completed ? "Volver a practicar" : "Entrar al taller"}
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
