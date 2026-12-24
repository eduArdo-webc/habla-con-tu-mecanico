"use client";

import { useState } from "react";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { QuoteReviewInput, QuoteReviewResponse } from "@/types/reviewer";
import { QuoteForm } from "@/components/reviewer/QuoteForm";
import { QuoteReport } from "@/components/reviewer/QuoteReport";
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import { CabeceraMuro } from "@/components/ui/Muro";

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
    <div className="space-y-9 md:space-y-[52px]">
      <CabeceraMuro
        etiqueta="Revisor de cotizaciones · Texto o foto · Pesos mexicanos (MXN)"
        titulo="¿Te están cobrando lo justo en el taller?"
        texto="Escribe lo que te quieren cobrar o sube una foto de la hoja de cotización indicando marca, modelo y año de tu carro. Te explicamos cada concepto en español claro, rangos de referencia para taller independiente y agencia, qué preguntar y señales de alerta."
      />

      <div className="max-w-[760px] space-y-6 md:space-y-8">
        <QuoteForm loading={loading} onSubmit={handleReview} />

        {error && <AvisoServicio>{error}</AvisoServicio>}

        {result && <QuoteReport result={result} />}
      </div>
    </div>
  );
}
