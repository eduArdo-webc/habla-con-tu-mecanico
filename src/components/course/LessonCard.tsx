"use client";

import Link from "next/link";
import {
  Car,
  AlertTriangle,
  Disc,
  Wrench,
  FileText,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { Lesson, LessonProgress } from "@/types/course";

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

export function LessonCard({ lesson, progress, isCurrent }: LessonCardProps) {
  const Icon = ICON_MAP[lesson.icon as keyof typeof ICON_MAP] ?? Car;
  const isCompleted = Boolean(progress?.completed);

  return (
    <Link
      href={`/curso/${lesson.slug}`}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${
        isCompleted
          ? "border-emerald-200 hover:border-emerald-400"
          : isCurrent
            ? "border-blue-300 ring-1 ring-blue-200"
            : "border-slate-200 hover:border-blue-300"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold transition ${
                isCompleted
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Lección {lesson.order} de 6
              </span>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lesson.estimatedMinutes} min de lectura</span>
              </div>
            </div>
          </div>

          {isCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completada ({progress?.quizScore}/{progress?.quizTotal})
            </span>
          ) : isCurrent ? (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              En curso
            </span>
          ) : null}
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
          {lesson.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{lesson.summary}</p>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">
        {isCompleted ? "Repasar lección" : "Abrir lección"}
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
