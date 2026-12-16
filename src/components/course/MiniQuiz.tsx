"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, HelpCircle, RotateCcw, ArrowRight, Award } from "lucide-react";
import type { QuizQuestion } from "@/types/course";
import { progressRepository } from "@/lib/storage/progress";

interface MiniQuizProps {
  lessonSlug: string;
  questions: [QuizQuestion, QuizQuestion, QuizQuestion];
  nextLessonHref?: string;
  nextLessonTitle?: string;
}

export function MiniQuiz({
  lessonSlug,
  questions,
  nextLessonHref,
  nextLessonTitle,
}: MiniQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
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
  }

  function handleRetry() {
    setSelectedAnswers({});
    setSubmitted(false);
  }

  const passed = currentScore >= 2;

  return (
    <section
      aria-labelledby="quiz-heading"
      className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="quiz-heading" className="text-lg font-bold text-slate-900">
              Mini quiz: comprueba lo aprendido
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Responde 3 preguntas rápidas (con 2 aciertos completas la lección)
            </p>
          </div>
        </div>

        {savedBest !== null && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Mejor puntaje: {savedBest}/{questions.length}
          </span>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {questions.map((q, qIdx) => {
          const picked = selectedAnswers[q.id];
          const isCorrect = picked === q.correctIndex;

          return (
            <fieldset
              key={q.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
            >
              <legend className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                {qIdx + 1}. {q.question}
              </legend>

              <div className="mt-3 space-y-2.5">
                {q.options.map((option, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRightOption = q.correctIndex === optIdx;

                  let styleClass = "border-slate-200 bg-white text-slate-800 hover:border-blue-300";

                  if (!submitted && isPicked) {
                    styleClass = "border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-600";
                  } else if (submitted && isRightOption) {
                    styleClass = "border-emerald-500 bg-emerald-50 text-emerald-950";
                  } else if (submitted && isPicked && !isRightOption) {
                    styleClass = "border-red-400 bg-red-50 text-red-950";
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${styleClass}`}
                    >
                      <span>{option}</span>
                      {submitted && isRightOption && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      )}
                      {submitted && isPicked && !isRightOption && (
                        <XCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-xl p-3 text-xs leading-relaxed sm:text-sm ${
                    isCorrect
                      ? "bg-emerald-100/70 text-emerald-950"
                      : "bg-amber-100/80 text-amber-950"
                  }`}
                >
                  <strong className="font-bold">
                    {isCorrect ? "¡Exacto! " : "Para tomar en cuenta: "}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-6">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
          >
            Calificar mis respuestas
          </button>
        ) : (
          <div
            className={`rounded-2xl border p-4 sm:p-5 ${
              passed ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"
            }`}
          >
            <p className="text-base font-bold text-slate-900">
              {passed
                ? `¡Muy bien! Obtuviste ${currentScore} de ${questions.length} aciertos. Lección completada.`
                : `Obtuviste ${currentScore} de ${questions.length}. Repasa las explicaciones e inténtalo de nuevo para completar la lección.`}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Volver a intentar
              </button>

              {passed && nextLessonHref && (
                <Link
                  href={nextLessonHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
                >
                  Siguiente: {nextLessonTitle}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
