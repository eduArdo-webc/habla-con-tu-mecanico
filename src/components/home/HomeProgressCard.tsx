"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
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
    <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Sin crear cuenta · Guardado en este dispositivo
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            Tu avance en &ldquo;Cómo hablar con tu mecánico&rdquo;
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span>
            {mounted ? completedCount : 0} de {TOTAL_LESSONS} lecciones
          </span>
        </div>
      </div>

      <div className="mt-4">
        <div
          className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={mounted ? percentage : 0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Avance del curso piloto"
        >
          <div
            className="h-full rounded-full bg-blue-700 transition-all duration-500"
            style={{ width: `${mounted ? percentage : 0}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {completedCount === 0
            ? "Empieza desde cero: cada lección toma menos de 5 minutos."
            : completedCount === TOTAL_LESSONS
              ? "¡Completaste las 6 lecciones! Pon a prueba lo aprendido en el simulador."
              : "Sigue donde te quedaste y practica con mini quizzes reales."}
        </p>
        <Link
          href={completedCount > 0 ? `/curso/${currentSlug}` : "/curso"}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          {completedCount > 0 ? "Continuar curso" : "Empezar curso gratis"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
