"use client";

import Link from "next/link";
import {
  Car,
  AlertTriangle,
  Disc,
  Wrench,
  FileText,
  ShieldCheck,
  CircleCheck,
  ChevronRight,
} from "lucide-react";
import type { Lesson, LessonProgress } from "@/types/course";
import { EtiquetaEstado } from "@/components/ui/EtiquetaEstado";
import { Ficha } from "@/components/ui/Ficha";

const ICON_MAP = {
  Car,
  AlertTriangle,
  Disc,
  Wrench,
  FileText,
  ShieldCheck,
} as const;

interface LessonCardProps {
  lesson: Lesson;
  progress?: LessonProgress;
  isCurrent?: boolean;
}

/** Una parada del camino del curso. Va dentro de una lista `<ol>`. */
export function LessonCard({ lesson, progress, isCurrent }: LessonCardProps) {
  const Icon = ICON_MAP[lesson.icon as keyof typeof ICON_MAP] ?? Car;
  const isCompleted = Boolean(progress?.completed);

  return (
    <li className="group/parada [&+&]:border-t [&+&]:border-borde">
      {/* El ::before es la línea del camino: une las fichas y queda detrás de ellas y del foco */}
      <Link
        href={`/curso/${lesson.slug}`}
        className="fila relative isolate gap-x-3.5 gap-y-3 p-4 before:absolute before:inset-y-0 before:left-[calc(2.5rem-2px)] before:-z-10 before:w-[4px] before:bg-borde focus-visible:rounded-[14px] group-first/parada:before:top-4 group-last/parada:before:bottom-auto group-last/parada:before:h-4 md:p-6 md:before:left-[calc(3rem-2px)] md:group-first/parada:before:top-6 md:group-last/parada:before:h-6"
      >
        <Ficha
          icono={isCompleted ? CircleCheck : Icon}
          tono={isCompleted ? "hecha" : isCurrent ? "actual" : "adorno"}
        />
        {/* Con el texto agrandado este bloque baja: su fondo evita que la línea cruce las letras */}
        <div className="min-w-0 flex-1 basis-36 bg-inherit">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <p className="text-apoyo text-tinta-suave">
              <span>Lección {lesson.order} de 6</span> ·{" "}
              <span>{lesson.estimatedMinutes} min de lectura</span>
            </p>
            {isCompleted ? (
              <EtiquetaEstado tono="bien" icono={CircleCheck}>
                Completada ({progress?.quizScore}/{progress?.quizTotal})
              </EtiquetaEstado>
            ) : isCurrent ? (
              <EtiquetaEstado tono="actual">En curso</EtiquetaEstado>
            ) : null}
          </div>

          <h2 className="mt-1.5 text-fila text-principal-fuerte">{lesson.title}</h2>
          <div className="md:flex md:flex-wrap md:items-end md:justify-between md:gap-x-6">
            <p className="mt-1.5 min-w-0 max-w-[62ch] text-cuerpo md:flex-1 md:basis-80">
              {lesson.summary}
            </p>
            <span className="mt-2 flex min-h-7 items-center justify-between gap-2 text-cuerpo font-bold text-principal">
              <span className="min-w-0">{isCompleted ? "Repasar lección" : "Abrir lección"}</span>
              <ChevronRight className="fila-flecha h-5 w-5 shrink-0" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
