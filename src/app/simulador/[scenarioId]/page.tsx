import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicScenarioById, getPublicScenarios } from "@/lib/simulator/scenarios";
import { MechanicChat } from "@/components/simulator/MechanicChat";

export function generateStaticParams() {
  return getPublicScenarios().map((s) => ({ scenarioId: s.id }));
}

export default async function SimulatorScenarioPage({
  params,
}: {
  params: Promise<{ scenarioId: string }>;
}) {
  const { scenarioId } = await params;
  const scenario = getPublicScenarioById(scenarioId);

  if (!scenario) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/simulador"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a los 5 escenarios
        </Link>
      </div>

      <MechanicChat scenario={scenario} />
    </div>
  );
}
