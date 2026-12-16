import { AlertCircle, CheckCircle2, AlertTriangle, OctagonAlert } from "lucide-react";
import type { QuoteReviewResponse } from "@/types/reviewer";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";

const SEMAPHORE_STYLES = {
  green: {
    bg: "border-emerald-300 bg-emerald-50 text-emerald-950",
    badge: "bg-emerald-600 text-white",
    label: "🟢 Precio razonable",
    icon: CheckCircle2,
  },
  yellow: {
    bg: "border-amber-300 bg-amber-50 text-amber-950",
    badge: "bg-amber-500 text-slate-950",
    label: "🟡 Pide más información",
    icon: AlertTriangle,
  },
  red: {
    bg: "border-red-300 bg-red-50 text-red-950",
    badge: "bg-red-600 text-white",
    label: "🔴 Señales claras de cobro excesivo",
    icon: OctagonAlert,
  },
} as const;

export function QuoteReport({ result }: { result: QuoteReviewResponse }) {
  if (result.needsMoreInfo) {
    return (
      <section
        role="status"
        className="rounded-3xl border-2 border-amber-300 bg-amber-50/90 p-5 shadow-sm sm:p-7"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-lg font-extrabold text-amber-950">
              Necesitamos un poco más de información antes de opinar
            </h2>
            <div className="text-slate-800">
              <MarkdownBlocks content={result.missingInfoMessage || result.formattedMarkdown} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const semConfig = result.semaphore ? SEMAPHORE_STYLES[result.semaphore] : null;
  const SemIcon = semConfig?.icon;

  return (
    <section
      aria-label="Resultado del análisis de cotización"
      className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      {semConfig && (
        <div className={`rounded-2xl border p-4 sm:p-5 ${semConfig.bg}`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold sm:text-sm ${semConfig.badge}`}
            >
              {SemIcon && <SemIcon className="h-4 w-4" aria-hidden="true" />}
              {semConfig.label}
            </span>
          </div>
          {result.verdict && (
            <p className="mt-2.5 text-sm font-semibold leading-relaxed sm:text-base">
              {result.verdict}
            </p>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 text-slate-800 sm:p-6">
        <MarkdownBlocks content={result.formattedMarkdown} />
      </div>
    </section>
  );
}
