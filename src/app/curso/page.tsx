"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { ALL_LESSONS } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import type { UserProgressState } from "@/types/course";
import { CursoCompletado } from "@/components/course/CursoCompletado";
import { LessonCard } from "@/components/course/LessonCard";
import { CabeceraMuro } from "@/components/ui/Muro";
import { Tramos } from "@/components/ui/Tramos";

export default function CursoPage() {
  const [progress, setProgress] = useState<UserProgressState | null>(null);

  useEffect(() => {
    const sync = () => setProgress(progressRepository.getState());
    sync();
    window.addEventListener("hctm-progress-updated", sync);
    return () => window.removeEventListener("hctm-progress-updated", sync);
  }, []);

  const completedCount = progress
    ? Object.values(progress.lessons).filter((l) => l.completed).length
    : 0;
  const percentage = Math.round((completedCount / ALL_LESSONS.length) * 100);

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
    <div className="space-y-9 md:space-y-[52px]">
      <CabeceraMuro
        etiqueta="Curso piloto · 6 lecciones prácticas"
        titulo="Cómo hablar con tu mecánico"
        texto="Aprende en menos de 30 minutos todo lo necesario para entender un diagnóstico, cuestionar cobros dudosos y defender tus derechos en cualquier taller o agencia de México."
        accion={
          completedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-discreto -ml-3.5 justify-self-start"
            >
              <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
              Reiniciar avance
            </button>
          )
        }
      />

      <div className="max-w-[760px] space-y-6 md:space-y-8">
        {completedCount === ALL_LESSONS.length && <CursoCompletado total={ALL_LESSONS.length} />}

        {/* Los tramos dicen cuántas lecciones van; el camino de abajo, cuáles */}
        <section className="rounded-panel bg-suave px-4 py-5 text-cuerpo md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 font-bold">
            <span className="text-fila text-principal-fuerte">Progreso general</span>
            <span>
              {completedCount} de {ALL_LESSONS.length} completadas ({percentage}%)
            </span>
          </div>
          <div className="mt-3.5">
            <Tramos
              total={ALL_LESSONS.length}
              llenos={completedCount}
              valor={percentage}
              etiqueta="Porcentaje completado del curso"
            />
          </div>
        </section>

        <section aria-label="Lista de lecciones">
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
    </div>
  );
}
