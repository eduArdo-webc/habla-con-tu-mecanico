"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, CircleCheck, CircleX, RotateCcw, TriangleAlert } from "lucide-react";
import type { QuizQuestion } from "@/types/course";
import { progressRepository } from "@/lib/storage/progress";
import { CursoCompletado } from "@/components/course/CursoCompletado";
import { EtiquetaEstado } from "@/components/ui/EtiquetaEstado";

const BIEN = "bg-bien-suave";
const CUIDADO = "border-[1.5px] border-cuidado-borde bg-cuidado-suave";

function IconoResultado({ bien }: { bien: boolean }) {
  return bien ? (
    <CircleCheck className="h-6 w-6 shrink-0 text-bien" aria-hidden="true" />
  ) : (
    <TriangleAlert className="h-6 w-6 shrink-0 text-cuidado-fuerte" aria-hidden="true" />
  );
}

interface MiniQuizProps {
  lessonSlug: string;
  /** Todas las lecciones del curso, para saber cuándo se completó. */
  courseSlugs: string[];
  questions: [QuizQuestion, QuizQuestion, QuizQuestion];
  nextLessonHref?: string;
  nextLessonTitle?: string;
}

export function MiniQuiz({
  lessonSlug,
  courseSlugs,
  questions,
  nextLessonHref,
  nextLessonTitle,
}: MiniQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [courseDone, setCourseDone] = useState(false);
  const [savedBest, setSavedBest] = useState<number | null>(null);

  useEffect(() => {
    const state = progressRepository.getState();
    const existing = state.lessons[lessonSlug];
    if (existing) {
      setSavedBest(existing.quizScore);
    } else {
      setSavedBest(null);
    }
    setSelectedAnswers({});
    setSubmitted(false);
  }, [lessonSlug]);

  const allAnswered = questions.every((q) => typeof selectedAnswers[q.id] === "number");

  const currentScore = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  function handleSelect(questionId: string, optionIndex: number) {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  }

  function handleSubmit() {
    if (!allAnswered) return;
    setSubmitted(true);
    const updated = progressRepository.saveLessonQuizResult(
      lessonSlug,
      currentScore,
      questions.length
    );
    setSavedBest(updated.lessons[lessonSlug]?.quizScore ?? currentScore);
    setCourseDone(courseSlugs.every((slug) => updated.lessons[slug]?.completed));
  }

  function handleRetry() {
    setSelectedAnswers({});
    setSubmitted(false);
  }

  const passed = currentScore >= 2;

  return (
    <section aria-labelledby="quiz-heading" className="min-w-0 max-w-[640px]">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1 basis-36">
          <h2
            id="quiz-heading"
            className="text-seccion text-principal-fuerte md:text-seccion-ancha"
          >
            Mini quiz
          </h2>
          <p className="mt-1 text-apoyo text-tinta-suave">
            3 preguntas. Con 2 aciertos completas la lección.
          </p>
        </div>

        {savedBest !== null && (
          <EtiquetaEstado tono={savedBest >= 2 ? "bien" : "neutra"} icono={Award}>
            Mejor puntaje: {savedBest}/{questions.length}
          </EtiquetaEstado>
        )}
      </div>

      <div className="mt-6 space-y-8">
        {questions.map((q, qIdx) => {
          const picked = selectedAnswers[q.id];
          const isCorrect = picked === q.correctIndex;

          return (
            <fieldset key={q.id} className="min-w-0">
              <legend className="text-subtitulo font-bold">
                {qIdx + 1}. {q.question}
              </legend>

              <div className="mt-3.5 grid grid-cols-1 gap-2.5">
                {q.options.map((option, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRightOption = q.correctIndex === optIdx;

                  let styleClass = "border-borde-fuerte bg-superficie";

                  if (!submitted && isPicked) {
                    styleClass = "border-principal bg-suave font-semibold";
                  } else if (!submitted) {
                    // El borde se engruesa hacia adentro para que nada se mueva
                    styleClass +=
                      " hover:border-principal hover:shadow-[inset_0_0_0_1px_rgb(var(--principal))] active:bg-suave";
                  } else if (isRightOption) {
                    styleClass = "border-bien bg-bien-suave font-semibold";
                  } else if (isPicked) {
                    styleClass = "border-peligro bg-peligro-suave font-semibold";
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isPicked}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex min-h-[52px] w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-control border-[1.5px] px-3.5 py-2.5 text-left text-cuerpo leading-[1.35] text-tinta transition-colors duration-200 ${styleClass}`}
                    >
                      {submitted && isRightOption ? (
                        <CircleCheck
                          className="h-[1.375rem] w-[1.375rem] shrink-0 text-bien"
                          aria-hidden="true"
                        />
                      ) : submitted && isPicked ? (
                        <CircleX
                          className="h-[1.375rem] w-[1.375rem] shrink-0 text-peligro"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className={`h-[1.375rem] w-[1.375rem] shrink-0 rounded-full bg-superficie ${
                            isPicked
                              ? "border-[7px] border-principal"
                              : "border-2 border-borde-fuerte"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="min-w-0 flex-1 basis-36">
                        {option}
                        {submitted && isRightOption && (
                          <span className="sr-only">{". "}Respuesta correcta</span>
                        )}
                        {submitted && isPicked && !isRightOption && (
                          <span className="sr-only">{". "}Tu respuesta, incorrecta</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 flex flex-wrap items-start gap-x-3 gap-y-1 rounded-control px-3.5 py-3 text-cuerpo ${
                    isCorrect ? BIEN : CUIDADO
                  }`}
                >
                  <IconoResultado bien={isCorrect} />
                  <p className="min-w-0 flex-1 basis-36 break-words">
                    <strong className="font-bold">
                      {isCorrect ? "¡Exacto! " : "Para tomar en cuenta: "}
                    </strong>
                    {q.explanation}
                  </p>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-8">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="btn-principal w-full md:w-auto"
          >
            Calificar mis respuestas
          </button>
        ) : (
          <div className={`rounded-panel p-4 md:p-6 ${passed ? BIEN : CUIDADO}`}>
            <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
              <IconoResultado bien={passed} />
              <p className="min-w-0 flex-1 basis-36 break-words text-subtitulo font-bold">
                {passed
                  ? `¡Muy bien! Obtuviste ${currentScore} de ${questions.length} aciertos. Lección completada.`
                  : `Obtuviste ${currentScore} de ${questions.length}. Repasa las explicaciones e inténtalo de nuevo para completar la lección.`}
              </p>
            </div>
            {/* Relleno en px en celular: con el texto al 200 % los botones siguen cabiendo en el panel */}
            <div className="mt-4 grid grid-cols-1 gap-3 md:flex md:flex-wrap">
              <button
                type="button"
                onClick={handleRetry}
                className={
                  passed
                    ? "btn-secundario gap-[8px] px-[12px] md:px-5"
                    : "btn-principal gap-[8px] px-[12px] md:px-5"
                }
              >
                <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
                Volver a intentar
              </button>

              {passed && !courseDone && nextLessonHref && (
                <Link href={nextLessonHref} className="btn-principal gap-[8px] px-[12px] md:px-5">
                  Siguiente: {nextLessonTitle}
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Siempre presente para que el lector de pantalla anuncie la felicitación */}
      <div role="status">
        {submitted && passed && courseDone && (
          <div className="mt-6">
            <CursoCompletado total={courseSlugs.length} conEnlaceAlCurso />
          </div>
        )}
      </div>
    </section>
  );
}
