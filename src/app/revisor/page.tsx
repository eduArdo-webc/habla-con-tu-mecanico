"use client";

import { useState } from "react";
import { FileSearch } from "lucide-react";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { QuoteReviewInput, QuoteReviewResponse } from "@/types/reviewer";
import { QuoteForm } from "@/components/reviewer/QuoteForm";
import { QuoteReport } from "@/components/reviewer/QuoteReport";

export default function RevisorPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteReviewResponse | null>(null);

  async function handleReview(input: QuoteReviewInput) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const headers = await buildProtectedHeaders();
      const res = await fetch("/api/revisor", {
        method: "POST",
        headers,
        body: JSON.stringify(input),
      });

      const data = (await res.json()) as QuoteReviewResponse & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "No se pudo revisar la cotización.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al analizar la cotización. Intenta de nuevo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
          Revisor de cotizaciones · Texto o foto · Pesos mexicanos (MXN)
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          ¿Te están cobrando lo justo en el taller?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Escribe lo que te quieren cobrar o sube una foto de la hoja de cotización indicando marca,
          modelo y año de tu carro. Te explicamos cada concepto en español claro, rangos de
          referencia para taller independiente y agencia, qué preguntar y señales de alerta.
        </p>
      </header>

      <QuoteForm loading={loading} onSubmit={handleReview} />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800"
        >
          {error}
        </div>
      )}

      {result && <QuoteReport result={result} />}
    </div>
  );
}
