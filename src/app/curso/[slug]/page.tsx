import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { ALL_LESSONS, getAdjacentLessons, getLessonBySlug } from "@/lib/course/lessons";
import { EjemploLeccion, SeccionesLeccion } from "@/components/course/ContenidoLeccion";
import { GlossaryList } from "@/components/course/GlossaryList";
import { MiniQuiz } from "@/components/course/MiniQuiz";
import { LessonProgressTracker } from "@/components/course/LessonProgressTracker";
import { ContextualTutorDrawer } from "@/components/course/ContextualTutorDrawer";
import { CONTENIDO_VISUAL } from "@/components/course/visual/contenido";
import { LeccionVisual } from "@/components/course/visual/LeccionVisual";
import { CabeceraMuro } from "@/components/ui/Muro";

export function generateStaticParams() {
  return ALL_LESSONS.map((lesson) => ({ slug: lesson.slug }));
}

export default async function LessonDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);

  if (!lesson) {
    notFound();
  }

  const { prev, next } = getAdjacentLessons(lesson.slug);
  const contenido = CONTENIDO_VISUAL[lesson.slug];

  // Navegación superior y encabezado de la lección
  const encabezado = (
    <CabeceraMuro
      antes={
        <Link href="/curso" className="btn-discreto">
          <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
          Volver al mapa del curso
        </Link>
      }
      etiqueta={
        <>
          Lección {lesson.order} de {ALL_LESSONS.length} ·{" "}
          <Clock className="inline h-4 w-4 align-[-0.125em]" aria-hidden="true" />{" "}
          {lesson.estimatedMinutes} min
        </>
      }
      titulo={lesson.title}
      // En la versión visual, el resumen abre la lección completa
      texto={contenido ? undefined : lesson.summary}
    />
  );

  const quiz = (
    <MiniQuiz
      lessonSlug={lesson.slug}
      courseSlugs={ALL_LESSONS.map((l) => l.slug)}
      questions={lesson.quiz}
      nextLessonHref={next ? `/curso/${next.slug}` : "/carro"}
      nextLessonTitle={next ? next.shortTitle : "Cómo funciona tu carro"}
    />
  );

  // Navegación entre lecciones
  const paginacion = (
    <nav
      aria-label="Paginación de lecciones"
      className="flex min-w-0 max-w-[640px] flex-col gap-3 md:flex-row md:justify-between"
    >
      {prev ? (
        <Link href={`/curso/${prev.slug}`} className="btn-secundario gap-[8px] px-[12px] md:px-5">
          <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
          Anterior: {prev.shortTitle}
        </Link>
      ) : (
        <span className="hidden md:block" />
      )}

      {next && (
        <Link href={`/curso/${next.slug}`} className="btn-secundario gap-[8px] px-[12px] md:px-5">
          Siguiente: {next.shortTitle}
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );

  if (contenido) {
    return (
      <LeccionVisual
        lesson={lesson}
        contenido={contenido}
        encabezado={encabezado}
        quiz={quiz}
        paginacion={paginacion}
      />
    );
  }

  return (
    // Desde 1024 px el glosario pasa a la derecha sin cambiar el orden de lectura
    <article className="grid grid-cols-1 gap-y-12 md:gap-y-[4.5rem] lg:grid-cols-[minmax(0,640px)_300px] lg:gap-x-[36px]">
      <LessonProgressTracker slug={lesson.slug} />

      <div className="min-w-0 lg:col-span-2 lg:row-start-1">{encabezado}</div>

      <SeccionesLeccion sections={lesson.sections} />

      <EjemploLeccion example={lesson.realWorldExample} />

      {/* Glosario */}
      <GlossaryList items={lesson.glossary} />

      {/* Tutor IA integrado con el contexto de esta lección */}
      <ContextualTutorDrawer lessonSlug={lesson.slug} lessonShortTitle={lesson.shortTitle} />

      {quiz}

      {paginacion}
    </article>
  );
}
