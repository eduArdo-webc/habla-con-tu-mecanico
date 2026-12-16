"use client";

import { useEffect, useState } from "react";
import { BookOpen, RotateCcw, CheckCircle2 } from "lucide-react";
import { ALL_LESSONS } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import type { UserProgressState } from "@/types/course";
import { LessonCard } from "@/components/course/LessonCard";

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
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Curso piloto · 6 lecciones prácticas
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Cómo hablar con tu mecánico
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Aprende en menos de 30 minutos todo lo necesario para entender un diagnóstico,
              cuestionar cobros dudosos y defender tus derechos en cualquier taller o agencia de
              México.
            </p>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar avance
            </button>
          )}
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center justify-between text-sm font-bold text-slate-800">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Progreso general
            </span>
            <span>
              {completedCount} de {ALL_LESSONS.length} completadas ({percentage}%)
            </span>
          </div>
          <div
            className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Porcentaje completado del curso"
          >
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </section>

      <section aria-label="Lista de lecciones" className="grid gap-4 sm:grid-cols-2">
        {ALL_LESSONS.map((lesson) => (
          <LessonCard
            key={lesson.slug}
            lesson={lesson}
            progress={progress?.lessons[lesson.slug]}
            isCurrent={progress?.currentLessonSlug === lesson.slug}
          />
        ))}
      </section>
    </div>
  );
}
