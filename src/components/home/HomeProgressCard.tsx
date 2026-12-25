"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { progressRepository } from "@/lib/storage/progress";
import { Tramos } from "@/components/ui/Tramos";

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
    <section
      aria-labelledby="avance-heading"
      className="rounded-panel bg-suave px-4 py-5 text-cuerpo md:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2
          id="avance-heading"
          className="text-seccion text-principal-fuerte md:text-seccion-ancha"
        >
          Tu avance en &ldquo;Cómo hablar con tu mecánico&rdquo;
        </h2>
        <p className="font-bold">
          {mounted ? completedCount : 0} de {TOTAL_LESSONS} lecciones
        </p>
      </div>

      {/* Un tramo por lección, para ver de un vistazo cuántas faltan */}
      <div className="my-3.5">
        <Tramos
          total={TOTAL_LESSONS}
          llenos={mounted ? completedCount : 0}
          valor={mounted ? percentage : 0}
          etiqueta="Avance del curso piloto"
        />
      </div>

      <div className="grid gap-3.5 md:flex md:flex-wrap md:items-center md:gap-x-8">
        <div className="min-w-0 md:flex-1 md:basis-72">
          <p>
            {completedCount === 0
              ? "Empieza desde cero: cada lección toma menos de 5 minutos."
              : completedCount === TOTAL_LESSONS
                ? "¡Completaste las 6 lecciones! Ahora mira cómo funciona tu carro por dentro."
                : "Sigue donde te quedaste y practica con mini quizzes reales."}
          </p>
          <p className="mt-1 text-apoyo text-tinta-suave">
            Sin crear cuenta · Guardado en este dispositivo
          </p>
        </div>
        <Link
          href={completedCount > 0 ? `/curso/${currentSlug}` : "/curso"}
          className={
            completedCount > 0
              ? "btn-principal w-full md:w-auto"
              : "btn-secundario w-full md:w-auto"
          }
        >
          {completedCount > 0 ? "Continuar curso" : "Empezar curso gratis"}
        </Link>
      </div>
    </section>
  );
}
