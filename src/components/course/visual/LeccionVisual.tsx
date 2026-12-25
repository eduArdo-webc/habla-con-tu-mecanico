import type { ReactNode } from "react";
import { ChevronDown, Info, OctagonAlert } from "lucide-react";
import type { Lesson } from "@/types/course";
import { EjemploLeccion, SeccionesLeccion } from "@/components/course/ContenidoLeccion";
import { ContextualTutorDrawer } from "@/components/course/ContextualTutorDrawer";
import { GlossaryList } from "@/components/course/GlossaryList";
import { LessonProgressTracker } from "@/components/course/LessonProgressTracker";
import type { ContenidoVisual } from "@/components/course/visual/contenido";
import { VideoLeccion } from "@/components/course/visual/VideoLeccion";

const ID_TEXTO_VIDEO = "texto-del-video";

const AVISOS = {
  peligro: {
    Icono: OctagonAlert,
    panel: "border-peligro bg-peligro-suave",
    icono: "text-peligro",
    titulo: "text-peligro-fuerte",
  },
  clave: {
    Icono: Info,
    panel: "border-principal bg-suave",
    icono: "text-principal",
    titulo: "text-principal-fuerte",
  },
};

const RESUMEN = "cursor-pointer list-none text-left [&::-webkit-details-marker]:hidden";

function Flecha() {
  return (
    <ChevronDown
      className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
      aria-hidden="true"
    />
  );
}

interface LeccionVisualProps {
  lesson: Lesson;
  contenido: ContenidoVisual;
  encabezado: ReactNode;
  quiz: ReactNode;
  paginacion: ReactNode;
}

/** Versión corta y visual de una lección. El texto completo queda en "Leer más". */
export function LeccionVisual({
  lesson,
  contenido,
  encabezado,
  quiz,
  paginacion,
}: LeccionVisualProps) {
  const { video, aviso, puntos, preguntas, ejemploDe } = contenido;
  const estilo = AVISOS[aviso.tipo];

  return (
    <article className="grid grid-cols-1 gap-y-9 md:gap-y-[52px]">
      <LessonProgressTracker slug={lesson.slug} />

      <div className="min-w-0">{encabezado}</div>

      {/* Desde 1024 px, el aviso y los puntos pasan a la derecha del video */}
      <div className="grid min-w-0 max-w-[640px] grid-cols-1 gap-y-9 md:gap-y-[52px] lg:max-w-none lg:grid-cols-[440px_minmax(0,1fr)] lg:items-start lg:gap-x-12">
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

        <div className="min-w-0 space-y-9">
          <div
            className={`flex flex-wrap items-start gap-3 rounded-panel border-2 ${estilo.panel} p-4`}
          >
            <estilo.Icono className={`h-7 w-7 shrink-0 ${estilo.icono}`} aria-hidden="true" />
            <div className="min-w-0 flex-1 basis-36">
              <p className={`text-subtitulo font-bold ${estilo.titulo}`}>{aviso.titulo}</p>
              <p className="mt-1 text-cuerpo">{aviso.texto}</p>
            </div>
          </div>

          <section>
            <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
              Lo que debes saber
            </h2>
            <ul className="mt-3 divide-y divide-borde border-t border-borde text-cuerpo">
              {puntos.map(({ Dibujo, texto, clave }) => (
                <li key={clave} className="flex flex-wrap items-center gap-4 py-4 last:pb-0">
                  <span className="w-[6.25rem] shrink-0 overflow-hidden rounded-control bg-suave">
                    <Dibujo className="block h-auto w-full" />
                  </span>
                  <p className="min-w-0 flex-1 basis-36">
                    {texto} <strong className="font-bold">{clave}</strong>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="min-w-0 max-w-[640px] rounded-panel bg-suave p-4 md:p-6">
        <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
          Pregúntale al mecánico
        </h2>
        <ul className="mt-3 space-y-3 text-cuerpo">
          {preguntas.map((pregunta) => (
            <li key={pregunta}>&ldquo;{pregunta}&rdquo;</li>
          ))}
        </ul>
      </section>

      {quiz}

      <details className="group min-w-0 max-w-[640px]">
        <summary className={`btn-secundario w-full justify-between ${RESUMEN}`}>
          Leer más: texto completo, ejemplo de {ejemploDe} y glosario
          <Flecha />
        </summary>
        <div className="mt-9 space-y-9 md:space-y-[52px]">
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
