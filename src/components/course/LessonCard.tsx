"use client";

import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import type { Lesson, LessonProgress } from "@/types/course";
import { CONTENIDO_VISUAL } from "@/components/course/visual/contenido";
import { EtiquetaEstado } from "@/components/ui/EtiquetaEstado";

interface LessonCardProps {
  lesson: Lesson;
  progress?: LessonProgress;
  isCurrent?: boolean;
}

/** Una lección con su dibujo. Va dentro de una lista `<ol>`. */
export function LessonCard({ lesson, progress, isCurrent }: LessonCardProps) {
  const isCompleted = Boolean(progress?.completed);
  const enCurso = !isCompleted && Boolean(isCurrent);
  // En testigos se usa el segundo dibujo: el testigo amarillo se reconoce mejor
  const puntos = CONTENIDO_VISUAL[lesson.slug]?.puntos;
  const Dibujo = puntos?.[lesson.slug === "testigos-del-tablero" ? 1 : 0]?.Dibujo;

  return (
    <li className="[&+&]:border-t [&+&]:border-borde">
      {/* Con el texto agrandado, el dibujo queda arriba y el texto abajo */}
      <Link
        href={`/curso/${lesson.slug}`}
        className={`fila group items-center gap-x-[14px] gap-y-3 p-[16px] focus-visible:rounded-panel md:gap-x-5 ${
          enCurso ? "bg-suave" : ""
        }`}
      >
        {Dibujo && (
          <span
            className={`relative w-[112px] shrink-0 rounded-control transition-colors duration-200 md:w-[150px] ${
              enCurso ? "bg-superficie" : "bg-suave group-hover:bg-superficie"
            }`}
          >
            <Dibujo className="block h-auto w-full" />
            {isCompleted && (
              <span className="absolute -right-[8px] -top-[8px] grid h-[28px] w-[28px] place-items-center rounded-full bg-bien text-white">
                <Check className="h-[18px] w-[18px]" strokeWidth={3} aria-hidden="true" />
              </span>
            )}
          </span>
        )}
        <div className="flex min-w-0 flex-1 basis-36 items-center gap-[8px] md:gap-5">
          <div className="min-w-0 flex-1">
            <p className="text-apoyo text-tinta-suave">
              Lección {lesson.order} · {lesson.estimatedMinutes} min
            </p>
            <h2 className="mt-0.5 break-words text-fila text-principal-fuerte">{lesson.title}</h2>
            {(isCompleted || enCurso) && (
              <p className="mt-2">
                {isCompleted ? (
                  <EtiquetaEstado tono="bien">
                    Completada ({progress?.quizScore}/{progress?.quizTotal})
                  </EtiquetaEstado>
                ) : (
                  <EtiquetaEstado tono="actual">En curso</EtiquetaEstado>
                )}
              </p>
            )}
          </div>
          <ChevronRight
            className="fila-flecha h-5 w-5 shrink-0 text-principal"
            aria-hidden="true"
          />
        </div>
      </Link>
    </li>
  );
}
