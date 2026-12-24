import Link from "next/link";
import { Award, RotateCcw, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EtiquetaEstado } from "@/components/ui/EtiquetaEstado";
import { Ficha } from "@/components/ui/Ficha";

interface FeedbackSummaryProps {
  feedback: string;
  honestyProfile?: "honest" | "inflated" | "mixed";
  onRetry: () => void;
}

export function FeedbackSummary({ feedback, honestyProfile, onRetry }: FeedbackSummaryProps) {
  const isHonest = honestyProfile === "honest";

  return (
    <section
      aria-label="Retroalimentación de tu visita simulada"
      className="-mx-4 space-y-6 bg-superficie px-4 py-6 md:mx-0 md:rounded-panel md:border md:border-borde md:px-6"
    >
      <div className="flex flex-wrap items-start gap-3">
        <Ficha icono={Award} tono="adorno" chica />
        <div className="min-w-0 flex-1 basis-36">
          <h2 className="text-seccion text-principal-fuerte [overflow-wrap:anywhere] md:text-seccion-ancha">
            Retroalimentación de tu visita al taller
          </h2>
          <p className="mt-1 text-apoyo text-tinta-suave">
            Así te fue negociando y haciendo preguntas clave
          </p>
        </div>

        {honestyProfile && (
          <EtiquetaEstado
            tono={isHonest ? "bien" : "cuidado"}
            icono={isHonest ? ShieldCheck : AlertTriangle}
          >
            {isHonest ? "Era un mecánico honesto" : "Tenía cobros inflados / extras"}
          </EtiquetaEstado>
        )}
      </div>

      <MarkdownBlocks content={feedback} />

      {/* Relleno en px en celular: con el texto al 200 % los botones siguen cabiendo */}
      <div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap md:justify-between">
        <button
          type="button"
          onClick={onRetry}
          className="btn-secundario gap-[8px] px-[12px] md:px-5"
        >
          <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
          Repetir este escenario
        </button>

        <Link href="/simulador" className="btn-principal gap-[8px] px-[12px] md:px-5">
          Probar otro escenario
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
