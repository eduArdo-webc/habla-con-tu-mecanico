"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircleQuestion, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { ChatWindow } from "@/components/tutor/ChatWindow";
import { Ficha } from "@/components/ui/Ficha";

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
    <section className="min-w-0 max-w-[640px] overflow-hidden rounded-panel bg-suave p-4 md:p-6">
      <div className="flex flex-wrap items-start gap-3">
        <Ficha icono={MessageCircleQuestion} tono="adorno" chica />
        <div className="min-w-0 flex-1 basis-36">
          <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
            ¿Tienes dudas sobre &ldquo;{lessonShortTitle}&rdquo;?
          </h2>
          <p className="mt-1 text-cuerpo">
            Pregúntale al Tutor IA aquí mismo sin salir de tu lección.
          </p>
        </div>
      </div>

      {/* Relleno en px en celular: con el texto al 200 % los botones siguen cabiendo en el panel */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:flex md:flex-wrap md:items-center">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className={
            open
              ? "btn-secundario gap-[8px] px-[12px] md:px-5"
              : "btn-principal gap-[8px] px-[12px] md:px-5"
          }
        >
          {open ? "Ocultar Tutor IA" : "Preguntar aquí mismo"}
          {open ? (
            <ChevronUp className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
        </button>

        {/* El panel ya es `suave`: al pasar el cursor el fondo cambia a blanco para que se note */}
        <Link
          href={`/tutor?leccion=${lessonSlug}`}
          className="btn-discreto gap-[8px] px-[12px] hover:bg-superficie active:bg-superficie"
        >
          Pantalla completa
          <ExternalLink className="h-5 w-5 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {open && (
        <div className="-mb-4 mt-4 animate-desplegar md:mb-0">
          <ChatWindow initialLessonSlug={lessonSlug} compact />
        </div>
      )}
    </section>
  );
}
