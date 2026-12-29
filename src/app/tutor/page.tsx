"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { ChatWindow } from "@/components/tutor/ChatWindow";
import { CabeceraMuro } from "@/components/ui/Muro";
import { Rueda } from "@/components/ui/Rueda";

function TutorContent() {
  const searchParams = useSearchParams();
  const leccion = searchParams.get("leccion");

  return <ChatWindow initialLessonSlug={leccion} />;
}

export default function TutorPage() {
  return (
    <>
      <CabeceraMuro
        titulo="Resuelve tu duda del carro"
        texto="Un ruido, una luz del tablero o lo que te dijo el mecánico."
        lateral={
          <div className="flex max-w-[62ch] flex-wrap items-start gap-x-2.5 gap-y-1 text-apoyo">
            <ShieldAlert className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 basis-36">
              Por tu seguridad, no explico reparaciones peligrosas ni doy diagnósticos definitivos
              sin revisión física.
            </span>
          </div>
        }
      />

      {/* En celular el chat va pegado al muro, sin marco */}
      <div className="md:mt-8">
        <Suspense
          fallback={
            <div
              role="status"
              className="-mx-4 flex min-h-[360px] flex-wrap content-center items-center justify-center gap-2.5 bg-superficie px-4 text-center text-cuerpo font-medium text-tinta-suave md:mx-0 md:rounded-panel md:border md:border-borde"
            >
              <Rueda className="h-9 w-9 text-principal-fuerte" />
              Cargando Tutor IA...
            </div>
          }
        >
          <TutorContent />
        </Suspense>
      </div>
    </>
  );
}
