"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { progressRepository } from "@/lib/storage/progress";

const TOTAL_LESSONS = 6;

export function HomeProgressCard() {
  const [completedCount, setCompletedCount] = useState(0);
  const [currentSlug, setCurrentSlug] = useState("partes-basicas-del-carro");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const state = progressRepository.getState();
      const count = Object.values(state.lessons).filter((l) => l.completed).length;
      setCompletedCount(count);
      if (state.currentLessonSlug) {
        setCurrentSlug(state.currentLessonSlug);
      }
    };
    sync();
    setMounted(true);
    window.addEventListener("hctm-progress-updated", sync);
    return () => window.removeEventListener("hctm-progress-updated", sync);
  }, []);

  const percentage = Math.min(100, Math.round((completedCount / TOTAL_LESSONS) * 100));

  return (
    <section aria-labelledby="avance-heading" className="rounded-xl bg-suave p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="avance-heading" className="text-xl leading-tight text-principal-fuerte sm:text-2xl">
          Tu avance en &ldquo;Cómo hablar con tu mecánico&rdquo;
        </h2>
        <p className="text-base font-bold">
          {mounted ? completedCount : 0} de {TOTAL_LESSONS} lecciones
        </p>
      </div>

      {/* Un tramo por lección, para ver de un vistazo cuántas faltan */}
      <div
        className="mt-4 grid grid-cols-6 gap-1.5"
        role="progressbar"
        aria-valuenow={mounted ? percentage : 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Avance del curso piloto"
      >
        {Array.from({ length: TOTAL_LESSONS }, (_, i) => (
          <span
            key={i}
            className={`h-4 rounded-[3px] border-2 border-principal transition-colors duration-500 first:rounded-l-lg last:rounded-r-lg ${
              mounted && i < completedCount ? "bg-principal" : "bg-superficie"
            }`}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-base">
            {completedCount === 0
              ? "Empieza desde cero: cada lección toma menos de 5 minutos."
              : completedCount === TOTAL_LESSONS
                ? "¡Completaste las 6 lecciones! Pon a prueba lo aprendido en el simulador."
                : "Sigue donde te quedaste y practica con mini quizzes reales."}
          </p>
          <p className="mt-1 text-sm text-tinta-suave">
            Sin crear cuenta · Guardado en este dispositivo
          </p>
        </div>
        <Link
          href={completedCount > 0 ? `/curso/${currentSlug}` : "/curso"}
          className="btn-principal w-full sm:w-auto"
        >
          {completedCount > 0 ? "Continuar curso" : "Empezar curso gratis"}
        </Link>
      </div>
    </section>
  );
}
