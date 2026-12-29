import type { ReactNode } from "react";
import { ChevronDown, OctagonAlert } from "lucide-react";
import type { Lesson } from "@/types/course";
import { EjemploLeccion, SeccionesLeccion } from "@/components/course/ContenidoLeccion";
import { ContextualTutorDrawer } from "@/components/course/ContextualTutorDrawer";
import { GlossaryList } from "@/components/course/GlossaryList";
import { LessonProgressTracker } from "@/components/course/LessonProgressTracker";
import type { ContenidoVisual } from "@/components/course/visual/contenido";
import { VideoLeccion } from "@/components/course/visual/VideoLeccion";

const ID_TEXTO_VIDEO = "texto-del-video";

const RESUMEN = "cursor-pointer list-none text-left [&::-webkit-details-marker]:hidden";

function Flecha() {
  return (
    <ChevronDown
      className="h-5 w-5 shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
      aria-hidden="true"
    />
  );
}

/** El riesgo va en rojo, con ícono y borde; el consejo, en arena y sin ellos. */
function Aviso({ tipo, titulo, texto, Dibujo }: ContenidoVisual["aviso"]) {
  const esPeligro = tipo === "peligro";

  return (
    // Con el texto agrandado, el dibujo queda arriba y el texto abajo
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-panel px-[16px] py-[14px] ${
        esPeligro ? "border-[1.5px] border-peligro-borde bg-peligro-suave" : "bg-arena"
      }`}
    >
      <Dibujo className="h-auto w-[84px] shrink-0" />
      <div className="min-w-0 flex-1 basis-[10.5rem]">
        {/* El vw evita que las palabras se partan con el texto muy agrandado */}
        <p
          className={`flex items-center gap-[8px] text-[min(1.375rem,9.5vw)] font-bold leading-[1.2] ${
            esPeligro ? "text-peligro-fuerte" : "text-tinta"
          }`}
        >
          {esPeligro && (
            <OctagonAlert className="h-[28px] w-[28px] shrink-0 text-peligro" aria-hidden="true" />
          )}
          <span className="min-w-0 break-words">{titulo}</span>
        </p>
        <p className="mt-1 break-words text-cuerpo leading-[1.35]">{texto}</p>
      </div>
    </div>
  );
}

/**
 * El sello de la página: una línea sale del dibujo y llega a la raya que sostiene el texto.
 * Si la lista mide menos de 19rem (texto agrandado), el texto baja y la línea y la raya se quitan.
 */
function Punto({ Dibujo, texto, senal: { x, y } }: ContenidoVisual["puntos"][number]) {
  const izquierda = { left: `${x}%`, top: `${y}%` };

  return (
    <li className="flex flex-col gap-3 py-3.5 [@container(min-width:19rem)]:flex-row [@container(min-width:19rem)]:items-center [@container(min-width:19rem)]:gap-0">
      <span className="relative w-full max-w-[190px] shrink-0 rounded-control bg-suave [@container(min-width:19rem)]:w-[44%]">
        <Dibujo className="block h-auto w-full" />
        <span
          className="absolute inset-0 hidden [@container(min-width:19rem)]:block"
          aria-hidden="true"
        >
          {/* Halo: separa la línea del dibujo y termina donde termina él */}
          <span
            className="absolute right-0 h-[4.5px] -translate-y-1/2 bg-suave"
            style={izquierda}
          />
          <span
            className="absolute h-[1.5px] -translate-y-1/2 bg-principal"
            style={{ ...izquierda, width: `calc(${100 - x}% + 18px)` }}
          />
          <span
            className="absolute h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-principal-fuerte bg-superficie"
            style={izquierda}
          />
        </span>
      </span>
      {/* El alto mínimo asegura que la línea toque la raya aunque el texto sea de un renglón */}
      <p className="flex min-w-0 items-center border-principal text-fila font-semibold leading-[1.3] [text-wrap:balance] md:text-[1.375rem] md:leading-[1.3] [@container(min-width:19rem)]:ml-[18px] [@container(min-width:19rem)]:min-h-[68px] [@container(min-width:19rem)]:flex-1 [@container(min-width:19rem)]:border-l-[1.5px] [@container(min-width:19rem)]:py-1 [@container(min-width:19rem)]:pl-[12px]">
        <span className="min-w-0 break-words">{texto}</span>
      </p>
    </li>
  );
}

interface LeccionVisualProps {
  lesson: Lesson;
  contenido: ContenidoVisual;
  encabezado: ReactNode;
  quiz: ReactNode;
  paginacion: ReactNode;
}

/** Versión corta y visual de una lección. El texto completo queda en un desplegable. */
export function LeccionVisual({
  lesson,
  contenido,
  encabezado,
  quiz,
  paginacion,
}: LeccionVisualProps) {
  const { video, aviso, puntos, preguntas } = contenido;

  return (
    <article className="grid grid-cols-1 gap-y-12 md:gap-y-[4.5rem]">
      <LessonProgressTracker slug={lesson.slug} />

      <div className="min-w-0">
        {encabezado}

        {/* Desde 1024 px, el aviso y los puntos pasan a la derecha del video */}
        <div className="mt-8 grid max-w-[640px] grid-cols-1 gap-y-9 lg:max-w-none lg:grid-cols-[440px_minmax(0,1fr)] lg:items-start lg:gap-x-12">
          <div className="min-w-0">
            <VideoLeccion
              carpeta={video.carpeta}
              segundos={video.segundos}
              nombre={video.nombre}
              descritoPor={ID_TEXTO_VIDEO}
            />
            <details className="group mt-1">
              <summary id={ID_TEXTO_VIDEO} className={`btn-discreto -ml-3.5 ${RESUMEN}`}>
                Leer lo que muestra el video
                <Flecha />
              </summary>
              <ol className="mt-3 list-decimal space-y-2 pl-6 text-cuerpo marker:font-bold marker:text-principal">
                {video.texto.map((paso) => (
                  <li key={paso}>{paso}</li>
                ))}
              </ol>
              {video.nota && <p className="mt-3 text-apoyo text-tinta-suave">{video.nota}</p>}
            </details>
          </div>

          <div className="min-w-0 space-y-8">
            <Aviso {...aviso} />

            <section>
              <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
                Lo que debes saber
              </h2>
              <ul className="mt-2 divide-y divide-borde [container-type:inline-size]">
                {puntos.map((punto) => (
                  <Punto key={punto.texto} {...punto} />
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <section className="min-w-0 max-w-[640px]">
        <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
          Pregúntale al mecánico
        </h2>
        <ul className="mt-4 grid grid-cols-1 justify-items-start gap-3">
          {preguntas.map((pregunta) => (
            <li
              key={pregunta}
              className="max-w-full break-words rounded-burbuja rounded-bl-[4px] bg-principal px-[18px] py-3 text-fila font-semibold leading-[1.35] text-white"
            >
              {pregunta}
            </li>
          ))}
        </ul>
      </section>

      {quiz}

      <details className="group min-w-0 max-w-[640px]">
        <summary className={`btn-secundario w-full justify-between ${RESUMEN}`}>
          Leer la lección completa
          <Flecha />
        </summary>
        <div className="mt-6 space-y-9 md:space-y-12">
          <p className="text-cuerpo">{lesson.summary}</p>
          <SeccionesLeccion sections={lesson.sections} />
          <EjemploLeccion example={lesson.realWorldExample} />
          <GlossaryList items={lesson.glossary} />
        </div>
      </details>

      <ContextualTutorDrawer lessonSlug={lesson.slug} lessonShortTitle={lesson.shortTitle} />

      {paginacion}
    </article>
  );
}
