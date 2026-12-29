"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Car, Disc, FileText, RotateCcw, ShieldCheck, Wrench } from "lucide-react";
import { ALL_LESSONS } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import type { UserProgressState } from "@/types/course";
import { CursoCompletado } from "@/components/course/CursoCompletado";
import { LessonCard } from "@/components/course/LessonCard";
import { Camino } from "@/components/ui/Camino";
import { CabeceraMuro } from "@/components/ui/Muro";

/** Los mismos íconos que usa el avance del inicio. */
const ICON_MAP = { Car, AlertTriangle, Disc, Wrench, FileText, ShieldCheck } as const;

export default function CursoPage() {
  const [progress, setProgress] = useState<UserProgressState | null>(null);

  useEffect(() => {
    const sync = () => setProgress(progressRepository.getState());
    sync();
    window.addEventListener("hctm-progress-updated", sync);
    return () => window.removeEventListener("hctm-progress-updated", sync);
  }, []);

  const total = ALL_LESSONS.length;
  const estaHecha = (slug: string) => Boolean(progress?.lessons[slug]?.completed);
  const completedCount = ALL_LESSONS.filter(({ slug }) => estaHecha(slug)).length;
  // La misma que la lista marca "En curso"; si ya se completó, la primera que falta
  const pendientes = ALL_LESSONS.filter(({ slug }) => !estaHecha(slug));
  const actual = (
    pendientes.find(({ slug }) => slug === progress?.currentLessonSlug) ?? pendientes[0]
  )?.slug;

  function handleReset() {
    if (
      window.confirm(
        "¿Quieres reiniciar tu progreso del curso en este navegador? Esta acción borrará tus puntajes guardados."
      )
    ) {
      setProgress(progressRepository.resetProgress());
    }
  }

  return (
    <div className="space-y-12 md:space-y-[4.5rem]">
      <CabeceraMuro
        titulo="Cómo hablar con tu mecánico"
        texto="6 lecciones cortas con video. Empieza por la que quieras."
      />

      <div className="max-w-[760px]">
        {completedCount === total ? (
          <CursoCompletado total={total} />
        ) : (
          <section aria-labelledby="avance-heading">
            <h2
              id="avance-heading"
              className="mb-5 text-seccion text-principal-fuerte md:mb-4 md:text-seccion-ancha"
            >
              {completedCount === 0
                ? "Empieza desde cero"
                : `Llevas ${completedCount} de ${total} lecciones`}
            </h2>
            <Camino
              etiqueta={`${completedCount} de ${total} lecciones`}
              pasos={ALL_LESSONS.map(({ slug, icon }) => ({
                icono: ICON_MAP[icon as keyof typeof ICON_MAP] ?? Car,
                estado: estaHecha(slug) ? "hecha" : slug === actual ? "actual" : "pendiente",
              }))}
            />
          </section>
        )}
        {completedCount > 0 && (
          <button type="button" onClick={handleReset} className="btn-discreto -ml-3.5 mt-3">
            <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
            Reiniciar avance
          </button>
        )}
      </div>

      <section aria-label="Lista de lecciones" className="max-w-[760px]">
        <ol className="overflow-hidden rounded-panel border border-borde bg-superficie">
          {ALL_LESSONS.map((lesson) => (
            <LessonCard
              key={lesson.slug}
              lesson={lesson}
              progress={progress?.lessons[lesson.slug]}
              isCurrent={progress?.currentLessonSlug === lesson.slug}
            />
          ))}
        </ol>
      </section>
    </div>
  );
}
