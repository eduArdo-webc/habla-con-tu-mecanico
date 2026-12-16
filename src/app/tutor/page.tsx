"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MessageCircleQuestion, ShieldAlert } from "lucide-react";
import { ChatWindow } from "@/components/tutor/ChatWindow";

function TutorContent() {
  const searchParams = useSearchParams();
  const leccion = searchParams.get("leccion");

  return <ChatWindow initialLessonSlug={leccion} />;
}

export default function TutorPage() {
  return (
    <div className="space-y-5">
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
          Tutor IA · Vocabulario de México · Adaptado a tu lección
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Resuelve tus dudas de mecánica sin tecnicismos
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          Cuéntame qué ruido hace tu carro, qué luz prendió en el tablero o qué te dijo tu mecánico.
          Te explico las posibilidades, qué tan urgente es y qué preguntar en el taller.
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Por tu seguridad, no damos instrucciones para hacer reparaciones peligrosas en casa ni
            diagnósticos definitivos sin revisión física.
          </span>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Cargando Tutor IA...
          </div>
        }
      >
        <TutorContent />
      </Suspense>
    </div>
  );
}
