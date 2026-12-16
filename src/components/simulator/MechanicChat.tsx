"use client";

import { useEffect, useRef, useState } from "react";
import {
  Send,
  Loader2,
  Wrench,
  CheckCircle2,
  SlidersHorizontal,
  XCircle,
  Lightbulb,
} from "lucide-react";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import { progressRepository } from "@/lib/storage/progress";
import type { ChatMessage, SimulatorScenarioPublic, UserDecision } from "@/types/simulator";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EmergencyAlert } from "@/components/tutor/EmergencyAlert";
import { FeedbackSummary } from "@/components/simulator/FeedbackSummary";

const QUESTION_STARTERS = [
  "¿Me puede dar la cotización desglosada separando refacciones y mano de obra?",
  "¿Me puede mostrar físicamente la pieza desgastada o la medición que hizo?",
  "¿Cuáles de estos trabajos son urgentes hoy y cuáles pueden esperar?",
  "¿Qué garantía por escrito me dan y me guardan mis refacciones viejas?",
];

export function MechanicChat({ scenario }: { scenario: SimulatorScenarioPublic }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "opening",
      role: "assistant",
      content: scenario.openingLine,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackResult, setFeedbackResult] = useState<{
    feedback: string;
    honestyProfile?: "honest" | "inflated" | "mixed";
  } | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, sending, evaluating, feedbackResult]);

  const userQuestionCount = messages.filter((m) => m.role === "user").length;

  async function handleSendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || sending || evaluating || feedbackResult) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    // El servidor solo usa los últimos turnos; mandar solo esos mantiene la petición pequeña
    const historyForApi = messages.slice(-16).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const headers = await buildProtectedHeaders();
      const res = await fetch("/api/simulador", {
        method: "POST",
        headers,
        body: JSON.stringify({
          scenarioId: scenario.id,
          mode: "chat",
          message: trimmed,
          history: historyForApi,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "No se pudo recibir respuesta del mecánico.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: data.reply!,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error al enviar tu pregunta.");
    } finally {
      setSending(false);
    }
  }

  async function handleFinishDecision(decision: UserDecision) {
    if (sending || evaluating) return;
    setError(null);
    setEvaluating(true);

    try {
      const headers = await buildProtectedHeaders();
      const res = await fetch("/api/simulador", {
        method: "POST",
        headers,
        body: JSON.stringify({
          scenarioId: scenario.id,
          mode: "feedback",
          decision,
          history: messages.slice(-16).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await res.json()) as {
        feedback?: string;
        honestyProfile?: "honest" | "inflated" | "mixed";
        error?: string;
      };

      if (!res.ok || !data.feedback) {
        throw new Error(data.error || "No se pudo evaluar la simulación.");
      }

      progressRepository.markScenarioCompleted(scenario.id);
      setFeedbackResult({
        feedback: data.feedback,
        honestyProfile: data.honestyProfile,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error al generar tu retroalimentación."
      );
    } finally {
      setEvaluating(false);
    }
  }

  function handleResetScenario() {
    setMessages([
      {
        id: "opening_retry",
        role: "assistant",
        content: scenario.openingLine,
        createdAt: new Date().toISOString(),
      },
    ]);
    setInput("");
    setError(null);
    setFeedbackResult(null);
  }

  return (
    <div className="space-y-5">
      {/* Ficha del caso */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            {scenario.workshopType} · Atiende: {scenario.mechanicName}
          </span>
          <span className="text-xs font-bold text-slate-500">{scenario.carModel}</span>
        </div>

        <h1 className="mt-2.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
          {scenario.title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          <strong className="font-semibold text-slate-900">Tu situación: </strong>
          {scenario.symptom}
        </p>

        <div className="mt-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 sm:text-sm">
          <strong className="font-bold text-slate-900">Cotización que te presentan: </strong>
          {scenario.initialQuoteSummary}
        </div>
      </section>

      {/* Ventana de conversación con el mecánico */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="max-h-[460px] min-h-[280px] space-y-4 overflow-y-auto p-4 sm:p-5">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isEmergency = !isUser && msg.content.trim().startsWith("🛑 No manejes el carro");

            return (
              <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[92%] sm:max-w-[82%] ${
                    isUser
                      ? "rounded-2xl rounded-br-sm bg-blue-700 px-4 py-3 text-sm text-white shadow-sm sm:text-[15px]"
                      : isEmergency
                        ? "w-full"
                        : "rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 shadow-sm"
                  }`}
                >
                  {!isUser && !isEmergency && (
                    <p className="mb-1 text-xs font-bold text-amber-800">{scenario.mechanicName}</p>
                  )}
                  {isUser ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  ) : isEmergency ? (
                    <EmergencyAlert content={msg.content} />
                  ) : (
                    <MarkdownBlocks content={msg.content} />
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-amber-700" aria-hidden="true" />
                {scenario.mechanicName} está respondiendo...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Sugerencias e input mientras no haya terminado la simulación */}
        {!feedbackResult && (
          <div className="border-t border-slate-200 bg-slate-50/70 p-3 sm:p-4">
            <div className="mb-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                Ideas para preguntarle antes de decidir:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUESTION_STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={sending || evaluating}
                    onClick={() => void handleSendMessage(q)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendMessage(input);
              }}
              className="flex items-end gap-2"
            >
              <label htmlFor="sim-chat-input" className="sr-only">
                Pregunta o responde al mecánico
              </label>
              <textarea
                id="sim-chat-input"
                rows={2}
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendMessage(input);
                  }
                }}
                placeholder="Hazle tus preguntas al mecánico aquí..."
                className="min-h-[48px] flex-1 resize-none rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={sending || evaluating || !input.trim()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Preguntar</span>
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Panel de decisión final para cerrar la visita y recibir retroalimentación */}
      {!feedbackResult ? (
        <section className="rounded-3xl border border-blue-200 bg-blue-50/70 p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            Toma tu decisión como cliente para recibir retroalimentación
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {userQuestionCount === 0
              ? "Consejo: hazle al menos 1 o 2 preguntas al mecánico arriba antes de elegir qué autorizar."
              : `Ya hiciste ${userQuestionCount} ${
                  userQuestionCount === 1 ? "pregunta" : "preguntas"
                }. Cuando estés listo, elige qué harías en la vida real:`}
          </p>

          {evaluating ? (
            <div className="mt-4 inline-flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-blue-800 shadow-sm">
              <Loader2 className="h-5 w-5 animate-spin text-blue-700" aria-hidden="true" />
              Analizando tus preguntas y tu decisión...
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("accept_all")}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-white px-4 py-3 text-xs font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                Autorizar cotización completa
              </button>

              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("accept_partial")}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-blue-300 bg-white px-4 py-3 text-xs font-bold text-blue-800 shadow-sm transition hover:bg-blue-100/60 sm:text-sm"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                Autorizar solo lo comprobado
              </button>

              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("reject_second_opinion")}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-red-300 bg-white px-4 py-3 text-xs font-bold text-red-800 shadow-sm transition hover:bg-red-50 sm:text-sm"
              >
                <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                Rechazar y pedir 2ª opinión
              </button>
            </div>
          )}
        </section>
      ) : (
        <FeedbackSummary
          feedback={feedbackResult.feedback}
          honestyProfile={feedbackResult.honestyProfile}
          onRetry={handleResetScenario}
        />
      )}
    </div>
  );
}
