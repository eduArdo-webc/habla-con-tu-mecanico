import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { getPublicScenarioById, getPublicScenarios } from "@/lib/simulator/scenarios";
import { MechanicChat } from "@/components/simulator/MechanicChat";
import { CabeceraMuro } from "@/components/ui/Muro";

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
    <div className="space-y-6 md:space-y-8">
      <CabeceraMuro
        antes={
          <Link href="/simulador" className="btn-discreto">
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            Volver a los 5 escenarios
          </Link>
        }
        etiqueta={
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <span className="min-w-0">
              <Wrench className="inline h-4 w-4 align-[-0.125em]" aria-hidden="true" />{" "}
              {scenario.workshopType} · Atiende: {scenario.mechanicName}
            </span>
            <span className="min-w-0">{scenario.carModel}</span>
          </span>
        }
        titulo={scenario.title}
      />

      <MechanicChat scenario={scenario} />
    </div>
  );
}
