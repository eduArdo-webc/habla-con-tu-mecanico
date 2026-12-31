import { ShieldAlert } from "lucide-react";
import { ChatWindow } from "@/components/tutor/ChatWindow";
import { CabeceraMuro } from "@/components/ui/Muro";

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
        <ChatWindow />
      </div>
    </>
  );
}
