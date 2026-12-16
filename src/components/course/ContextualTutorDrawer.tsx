"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircleQuestion, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { ChatWindow } from "@/components/tutor/ChatWindow";

interface ContextualTutorDrawerProps {
  lessonSlug: string;
  lessonShortTitle: string;
}

export function ContextualTutorDrawer({
  lessonSlug,
  lessonShortTitle,
}: ContextualTutorDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <MessageCircleQuestion
            className="mt-0.5 h-6 w-6 shrink-0 text-indigo-700"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              ¿Tienes dudas sobre &ldquo;{lessonShortTitle}&rdquo;?
            </h2>
            <p className="mt-0.5 text-sm text-slate-700">
              Pregúntale al Tutor IA aquí mismo sin salir de tu lección.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800"
          >
            {open ? "Ocultar Tutor IA" : "Preguntar aquí mismo"}
            {open ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href={`/tutor?leccion=${lessonSlug}`}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Pantalla completa
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {open && (
        <div className="mt-4">
          <ChatWindow initialLessonSlug={lessonSlug} compact />
        </div>
      )}
    </section>
  );
}
