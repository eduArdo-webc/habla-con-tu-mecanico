import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Lightbulb,
  Sparkles,
  MessageCircleQuestion,
} from "lucide-react";
import { ALL_LESSONS, getAdjacentLessons, getLessonBySlug } from "@/lib/course/lessons";
import { GlossaryList } from "@/components/course/GlossaryList";
import { MiniQuiz } from "@/components/course/MiniQuiz";
import { LessonProgressTracker } from "@/components/course/LessonProgressTracker";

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
    <article className="space-y-6">
      <LessonProgressTracker slug={lesson.slug} />

      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/curso"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver al mapa del curso
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          Lección {lesson.order} de {ALL_LESSONS.length} ·{" "}
          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {lesson.estimatedMinutes} min
        </span>
      </div>

      {/* Encabezado de la lección */}
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-slate-600">{lesson.summary}</p>
      </header>

      {/* Secciones de explicación sencilla */}
      <div className="space-y-4">
        {lesson.sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{section.heading}</h2>

            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {section.bullets && section.bullets.length > 0 && (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-800"
                  >
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-700"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.tip && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-950">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
                <p>
                  <strong className="font-bold">Tip para el taller: </strong>
                  {section.tip}
                </p>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Ejemplo real */}
      <section className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Ejemplo de la vida real en México
        </div>
        <h2 className="mt-2 text-lg font-bold text-slate-900">{lesson.realWorldExample.title}</h2>
        <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
          <p>
            <strong className="font-semibold text-slate-900">La situación: </strong>
            {lesson.realWorldExample.situation}
          </p>
          <p>
            <strong className="font-semibold text-slate-900">Qué pasó realmente: </strong>
            {lesson.realWorldExample.whatHappened}
          </p>
        </div>
        <div className="mt-4 rounded-xl bg-white/90 p-3.5 text-sm font-semibold text-amber-950 ring-1 ring-amber-200">
          💡 Moraleja práctica: {lesson.realWorldExample.keyTakeaway}
        </div>
      </section>

      {/* Glosario */}
      <GlossaryList items={lesson.glossary} />

      {/* Atajo al Tutor IA con el contexto de esta lección */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <MessageCircleQuestion
            className="mt-0.5 h-6 w-6 shrink-0 text-indigo-700"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              ¿Te quedó alguna duda sobre &ldquo;{lesson.shortTitle}&rdquo;?
            </h2>
            <p className="mt-0.5 text-sm text-slate-700">
              El Tutor IA sabe en qué lección estás y te responde con palabras sencillas.
            </p>
          </div>
        </div>
        <Link
          href={`/tutor?leccion=${lesson.slug}`}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800"
        >
          Preguntar al Tutor IA
        </Link>
      </section>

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
        className="flex flex-col justify-between gap-3 pt-2 sm:flex-row"
      >
        {prev ? (
          <Link
            href={`/curso/${prev.slug}`}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Anterior: {prev.shortTitle}
          </Link>
        ) : (
          <span />
        )}

        {next && (
          <Link
            href={`/curso/${next.slug}`}
            className="inline-flex min-h-[46px] items-center justify-end gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            Siguiente: {next.shortTitle}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
