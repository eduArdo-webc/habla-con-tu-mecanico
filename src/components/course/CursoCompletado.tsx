import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Carro de frente con su palomita y papelitos. Es adorno: el título lo dice todo. */
function DibujoFelicidades({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 116"
      className={className}
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Papelitos */}
      <g strokeWidth="6">
        <path d="M14 44l6 8M52 8l3 9M146 62l-8 4" className="stroke-principal" />
        <path d="M30 18l8 6M84 5l-3 9M9 74l9-1" className="stroke-superficie" />
      </g>

      {/* Llantas */}
      <g className="fill-principal-fuerte">
        <rect x="36" y="82" width="18" height="28" rx="6" />
        <rect x="106" y="82" width="18" height="28" rx="6" />
      </g>

      {/* Carrocería */}
      <g className="fill-superficie stroke-principal-fuerte" strokeWidth="5">
        <path d="M46 62l9-26q2-6 9-6h32q7 0 9 6l9 26Z" />
        <rect x="32" y="60" width="96" height="36" rx="11" />
      </g>
      <path d="M57 58l7-18h32l7 18Z" className="fill-principal" />
      <path d="M66 86h28" className="stroke-principal-fuerte" strokeWidth="5" />
      <g className="fill-suave stroke-principal-fuerte" strokeWidth="4">
        <circle cx="47" cy="76" r="7" />
        <circle cx="113" cy="76" r="7" />
      </g>

      {/* Palomita */}
      <g transform="translate(124 36)">
        <circle r="21" className="fill-bien stroke-superficie" strokeWidth="5" />
        <path d="M-9 1l6.5 6.5L9-6" className="stroke-superficie" strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
}

/** Felicitación al completar todas las lecciones. */
export function CursoCompletado({
  total,
  conEnlaceAlCurso = false,
}: {
  total: number;
  /** En una lección, ofrece también volver al mapa del curso. */
  conEnlaceAlCurso?: boolean;
}) {
  return (
    <section
      aria-labelledby="curso-completado"
      className="grid min-w-0 grid-cols-1 items-center gap-4 rounded-panel bg-acento p-4 text-tinta md:grid-cols-[auto_minmax(0,1fr)] md:gap-6 md:p-6 [&_:focus-visible]:outline-principal-fuerte"
    >
      <DibujoFelicidades className="h-auto w-40 max-w-full md:w-44" />
      <div className="min-w-0">
        <h2
          id="curso-completado"
          className="text-seccion text-principal-fuerte md:text-seccion-ancha"
        >
          ¡Felicidades! Completaste las {total} lecciones
        </h2>
        <p className="mt-2 text-cuerpo">
          Ya sabes qué preguntar en el taller. Ahora practica una visita en el simulador.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:flex md:flex-wrap">
          <Link href="/simulador" className="btn-principal gap-[8px] px-[12px] md:px-5">
            Practicar en el simulador
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
          {conEnlaceAlCurso && (
            <Link href="/curso" className="btn-secundario gap-[8px] px-[12px] md:px-5">
              Ver mi avance
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
