"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { AvisoServicio } from "@/components/ui/AvisoServicio";

interface VideoLeccionProps {
  /** Carpeta en public/lecciones; el video lleva el mismo nombre. */
  carpeta: string;
  segundos: number;
  nombre: string;
  /** Id de la versión escrita del video. */
  descritoPor: string;
}

export function VideoLeccion({ carpeta, segundos, nombre, descritoPor }: VideoLeccionProps) {
  const marcoRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const [estado, setEstado] = useState<"portada" | "iniciado" | "error">("portada");

  function reproducir() {
    const video = videoRef.current;
    if (!video) return;
    // El MP4 se pide hasta aquí. play() va en el mismo toque: si no, iPhone lo bloquea
    video.src = `/lecciones/${carpeta}/${carpeta}.mp4`;
    // Si no carga, avisa onError; en otro caso quedan los controles para volver a intentar
    video.play().catch(() => {});
    setEstado("iniciado");
  }

  function avisarError() {
    const video = videoRef.current;
    // Sin src vuelve a verse la portada
    video?.removeAttribute("src");
    video?.load();
    setEstado("error");
  }

  useEffect(() => {
    if (estado === "error") botonRef.current?.focus({ preventScroll: true });
    if (estado !== "iniciado") return;

    videoRef.current?.focus({ preventScroll: true });

    const marco = marcoRef.current;
    if (!marco) return;
    const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
    const libre =
      window.innerHeight - parseFloat(scrollPaddingTop) - parseFloat(scrollPaddingBottom);
    // Con el celular acostado no cabe entero: se alinea abajo, donde están los controles.
    // El movimiento suave (o no) lo decide scroll-behavior en globals.css
    marco.scrollIntoView({ block: marco.offsetHeight > libre ? "end" : "nearest" });
  }, [estado]);

  return (
    <div>
      {/* El ancho también depende del alto libre entre las barras fijas, para que el video quepa
          entero. Se descuentan 24 px de aire, 22 del marco y el pie; el video mide 4 × 5 */}
      <div
        ref={marcoRef}
        className="w-[max(262px,min(100%,440px,(100svh_-_var(--alto-encabezado)_-_var(--alto-menu)_-_var(--hueco-sello)_-_46px_-_1.95rem)_*_0.8_+_22px))] max-w-full rounded-panel border border-borde bg-superficie p-[10px]"
      >
        <div className="relative overflow-hidden rounded-[6px] bg-suave">
          <video
            ref={videoRef}
            poster={`/lecciones/${carpeta}/portada.jpg`}
            width={1080}
            height={1350}
            preload="none"
            playsInline
            controls={estado === "iniciado"}
            tabIndex={estado === "iniciado" ? 0 : undefined}
            onError={avisarError}
            aria-label={`Video: ${nombre}`}
            aria-describedby={descritoPor}
            className="block aspect-[4/5] w-full focus-visible:-outline-offset-4"
          />
          {estado !== "iniciado" && (
            // Toda la portada se toca, no solo el letrero
            <button
              ref={botonRef}
              type="button"
              onClick={reproducir}
              className="absolute inset-0 flex items-end rounded-[6px] p-[12px] focus-visible:-outline-offset-4"
            >
              <span className="btn-principal gap-[8px] px-[12px] md:px-5">
                <Play className="h-5 w-5 shrink-0 fill-current" aria-hidden="true" />
                Reproducir video
              </span>
            </button>
          )}
        </div>
        <p className="px-1 pt-2 text-apoyo text-tinta-suave">{segundos} segundos · sin sonido</p>
      </div>

      {estado === "error" && (
        <div className="mt-3 max-w-[440px]">
          <AvisoServicio>
            No se pudo cargar el video. Revisa tu conexión e inténtalo de nuevo.
          </AvisoServicio>
        </div>
      )}
    </div>
  );
}
