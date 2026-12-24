import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Lightbulb } from "lucide-react";
import { ALL_LESSONS, getAdjacentLessons, getLessonBySlug } from "@/lib/course/lessons";
import { GlossaryList } from "@/components/course/GlossaryList";
import { MiniQuiz } from "@/components/course/MiniQuiz";
import { LessonProgressTracker } from "@/components/course/LessonProgressTracker";
import { ContextualTutorDrawer } from "@/components/course/ContextualTutorDrawer";
import { Ficha } from "@/components/ui/Ficha";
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

  return (
    // Desde 1024 px el glosario pasa a la derecha sin cambiar el orden de lectura
    <article className="grid grid-cols-1 gap-y-9 md:gap-y-[52px] lg:grid-cols-[minmax(0,640px)_300px] lg:gap-x-[36px]">
      <LessonProgressTracker slug={lesson.slug} />

      {/* Navegación superior y encabezado de la lección */}
      <div className="min-w-0 lg:col-span-2 lg:row-start-1">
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
          texto={lesson.summary}
        />
      </div>

      {/* Secciones de explicación sencilla */}
      <div className="min-w-0 max-w-[640px] space-y-9 md:space-y-[52px]">
        {lesson.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
              {section.heading}
            </h2>

            <div className="mt-3 max-w-[62ch] space-y-3 text-cuerpo">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-3 max-w-[62ch] divide-y divide-borde text-cuerpo">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3 py-3">
                    <span
                      className="mt-[0.62em] h-[7px] w-[7px] shrink-0 rounded-[2px] bg-principal"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.tip && (
              <div className="mt-4 flex flex-wrap items-start gap-3 rounded-panel bg-suave p-4 text-cuerpo md:p-6">
                <Ficha icono={Lightbulb} tono="adorno" chica />
                <p className="min-w-0 flex-1 basis-36">
                  <strong className="font-bold">Tip para el taller: </strong>
                  {section.tip}
                </p>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Ejemplo real */}
      <section className="min-w-0 max-w-[640px] rounded-panel bg-suave p-4 md:p-6">
        <p className="text-apoyo font-semibold text-tinta-suave">
          Ejemplo de la vida real en México
        </p>
        <h2 className="mt-1 text-seccion text-principal-fuerte md:text-seccion-ancha">
          {lesson.realWorldExample.title}
        </h2>
        <div className="mt-3 space-y-3 text-cuerpo">
          <p>
            <strong className="font-bold">La situación: </strong>
            {lesson.realWorldExample.situation}
          </p>
          <p>
            <strong className="font-bold">Qué pasó realmente: </strong>
            {lesson.realWorldExample.whatHappened}
          </p>
        </div>
        <div className="mt-4 flex items-start gap-2 text-cuerpo font-semibold">
          <Lightbulb
            className="mt-[0.1875rem] h-5 w-5 shrink-0 text-principal"
            aria-hidden="true"
          />
          <p className="min-w-0">Moraleja práctica: {lesson.realWorldExample.keyTakeaway}</p>
        </div>
      </section>

      {/* Glosario */}
      <GlossaryList items={lesson.glossary} />

      {/* Tutor IA integrado con el contexto de esta lección */}
      <ContextualTutorDrawer lessonSlug={lesson.slug} lessonShortTitle={lesson.shortTitle} />

      {/* Mini Quiz */}
      <MiniQuiz
        lessonSlug={lesson.slug}
        questions={lesson.quiz}
        nextLessonHref={next ? `/curso/${next.slug}` : "/simulador"}
        nextLessonTitle={next ? next.shortTitle : "Practicar en el simulador"}
      />

      {/* Navegación entre lecciones */}
      <nav
        aria-label="Paginación de lecciones"
        className="flex min-w-0 max-w-[640px] flex-col gap-3 md:flex-row md:justify-between"
      >
        {prev ? (
          <Link href={`/curso/${prev.slug}`} className="btn-secundario">
            <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            Anterior: {prev.shortTitle}
          </Link>
        ) : (
          <span className="hidden md:block" />
        )}

        {next && (
          <Link href={`/curso/${next.slug}`} className="btn-secundario">
            Siguiente: {next.shortTitle}
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
