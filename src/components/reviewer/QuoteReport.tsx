import { CircleAlert } from "lucide-react";
import type { QuoteReviewResponse } from "@/types/reviewer";
import { Semaforo, TITULOS_SEMAFORO } from "@/components/reviewer/Semaforo";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";

/** La línea llega como "🟢 Precio razonable: frase". Devuelve la frase, o todo el texto sin emoji si no coincide. */
function fraseDelVeredicto(verdict: string, titulo: string): string {
  const inicio = verdict.search(/🟢|🟡|🔴/u);
  const texto = verdict
    .slice(Math.max(inicio, 0))
    .replace(/^(?:🟢|🟡|🔴)\s*/u, "")
    .replaceAll("**", "")
    .trim();
  const resto = texto.slice(titulo.length);
  if (!texto.toLowerCase().startsWith(titulo.toLowerCase()) || /^\p{L}/u.test(resto)) {
    return verdict
      .replace(/(?:🟢|🟡|🔴)\s*/gu, "")
      .replaceAll("**", "")
      .trim();
  }
  return resto.replace(/^[\s:.,–—-]+/u, "");
}

/** Quita del análisis el renglón "Semáforo:" y el veredicto, que ya se muestran arriba. */
function analisisSinRepetir(markdown: string, verdict: string): string {
  // Si hay texto antes del emoji, arriba no sale completo: se deja todo el análisis
  if (!/^(?:\*\*)?(?:🟢|🟡|🔴)/u.test(verdict)) return markdown;
  return markdown
    .split("\n")
    .filter((linea) => {
      const texto = linea.trim();
      return texto !== "**Semáforo:**" && texto.replace(/^[-*•\s]+/, "").trim() !== verdict;
    })
    .join("\n")
    .trim();
}

export function QuoteReport({ result }: { result: QuoteReviewResponse }) {
  if (result.needsMoreInfo) {
    return (
      <section
        role="status"
        className="flex flex-wrap items-start gap-3 rounded-panel border-[1.5px] border-cuidado-borde bg-cuidado-suave p-4 text-tinta md:p-6"
      >
        <CircleAlert className="h-7 w-7 shrink-0 text-cuidado-fuerte" aria-hidden="true" />
        <div className="min-w-0 flex-1 basis-36">
          <h2 className="text-seccion md:text-seccion-ancha">
            Necesitamos un poco más de información antes de opinar
          </h2>
          <div className="mt-2">
            <MarkdownBlocks content={result.missingInfoMessage || result.formattedMarkdown} />
          </div>
        </div>
      </section>
    );
  }

  const { semaphore, verdict, formattedMarkdown } = result;

  return (
    <section
      aria-label="Resultado del análisis de cotización"
      className="-mx-4 space-y-6 bg-superficie px-4 py-6 md:mx-0 md:rounded-panel md:border md:border-borde md:px-6"
    >
      {semaphore && (
        <Semaforo
          color={semaphore}
          frase={verdict && fraseDelVeredicto(verdict, TITULOS_SEMAFORO[semaphore])}
        />
      )}

      <MarkdownBlocks
        content={
          semaphore && verdict ? analisisSinRepetir(formattedMarkdown, verdict) : formattedMarkdown
        }
      />
    </section>
  );
}
