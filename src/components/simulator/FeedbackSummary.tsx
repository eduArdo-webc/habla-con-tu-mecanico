import Link from "next/link";
import { Award, RotateCcw, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";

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
      className="space-y-5 rounded-3xl border-2 border-blue-200 bg-white p-5 shadow-md sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-700 text-white">
            <Award className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Retroalimentación de tu visita al taller
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Así te fue negociando y haciendo preguntas clave
            </p>
          </div>
        </div>

        {honestyProfile && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isHonest ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
            }`}
          >
            {isHonest ? (
              <>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Era un mecánico honesto
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                Tenía cobros inflados / extras
              </>
            )}
          </span>
        )}
      </div>

      <div className="rounded-2xl bg-slate-50/80 p-4 text-slate-800 sm:p-6">
        <MarkdownBlocks content={feedback} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Repetir este escenario
        </button>

        <Link
          href="/simulador"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
        >
          Probar otro escenario
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
