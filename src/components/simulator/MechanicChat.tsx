"use client";

import { useEffect, useRef, useState } from "react";
import {
  Send,
  CheckCircle2,
  ChevronRight,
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
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import { Rueda } from "@/components/ui/Rueda";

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
  const alertaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Una alerta de emergencia se lee desde su título; lo demás baja al último mensaje
    const alerta = sending || evaluating || feedbackResult || error ? null : alertaRef.current;
    (alerta ?? bottomRef.current)?.scrollIntoView({
      behavior: sinMovimiento ? "auto" : "smooth",
      block: alerta ? "start" : "nearest",
    });
  }, [messages, sending, evaluating, feedbackResult, error]);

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
    <div className="max-w-[760px] space-y-6 md:space-y-8">
      {/* Situación y cotización: el dato central del caso */}
      <section className="space-y-3 rounded-panel bg-suave p-4 text-cuerpo md:p-6">
        <p className="max-w-[62ch]">
          <strong className="font-bold">Tu situación: </strong>
          {scenario.symptom}
        </p>
        <p className="max-w-[62ch]">
          <strong className="font-bold">Cotización que te presentan: </strong>
          {scenario.initialQuoteSummary}
        </p>
      </section>

      {/* Conversación con el mecánico. En celular llega a las orillas de la pantalla */}
      <section className="-mx-4 bg-superficie text-cuerpo md:mx-0 md:overflow-hidden md:rounded-panel md:border md:border-borde">
        <div className="max-h-[460px] min-h-[280px] space-y-[22px] overflow-y-auto px-4 pb-1 pt-5 focus-visible:-outline-offset-4 md:px-6 md:pt-6">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isEmergency = !isUser && msg.content.trim().startsWith("🛑 No manejes el carro");

            return (
              <div
                key={msg.id}
                ref={isEmergency && msg === messages.at(-1) ? alertaRef : undefined}
                className={`flex animate-aparecer scroll-mt-4 ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={
                    isUser
                      ? "min-w-0 max-w-[86%] rounded-burbuja rounded-br-[5px] bg-principal px-[15px] py-[11px] text-white md:max-w-[min(86%,480px)]"
                      : isEmergency
                        ? "w-full min-w-0 max-w-[640px]"
                        : "min-w-0 max-w-[86%] rounded-burbuja rounded-bl-[5px] bg-suave px-[15px] py-[11px] md:max-w-[min(86%,480px)]"
                  }
                >
                  {!isUser && !isEmergency && (
                    <p className="mb-1 font-bold leading-[1.45] text-principal-fuerte">
                      {scenario.mechanicName}
                    </p>
                  )}
                  {isUser ? (
                    <p className="whitespace-pre-wrap leading-[1.45] [overflow-wrap:anywhere]">
                      {msg.content}
                    </p>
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
            <div
              role="status"
              className="flex min-h-9 animate-aparecer flex-wrap items-center gap-2.5 font-medium text-tinta-suave"
            >
              <Rueda className="h-9 w-9 text-principal-fuerte" />
              <span className="min-w-0 flex-1 basis-36">
                {scenario.mechanicName} está respondiendo...
              </span>
            </div>
          )}

          {error && (
            <div className="max-w-[640px]">
              <AvisoServicio>{error}</AvisoServicio>
            </div>
          )}

          {/* El margen deja a la vista el último aviso cuando la página sube hasta aquí al decidir */}
          <div ref={bottomRef} className="scroll-mt-[140px]" />
        </div>

        {/* Sugerencias e input mientras no haya terminado la simulación */}
        {!feedbackResult && (
          <>
            <div className="border-t border-borde">
              <p className="flex items-start gap-2 px-4 pb-2 pt-3.5 font-bold md:px-6">
                <Lightbulb
                  className="mt-[0.1875rem] h-5 w-5 shrink-0 text-principal"
                  aria-hidden="true"
                />
                <span className="min-w-0">Ideas para preguntarle antes de decidir:</span>
              </p>
              <div className="grid gap-px border-t border-borde bg-borde md:grid-cols-2">
                {QUESTION_STARTERS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={sending || evaluating}
                    onClick={() => void handleSendMessage(q)}
                    className="fila group min-h-[44px] flex-nowrap items-center gap-3 px-4 py-2.5 leading-[1.4] md:px-6"
                  >
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{q}</span>
                    <ChevronRight
                      className="fila-flecha h-5 w-5 shrink-0 text-principal group-disabled:text-apagado-texto"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendMessage(input);
              }}
              className="border-t border-borde px-[12px] py-2.5 md:px-5 md:py-3.5"
            >
              <div className="flex items-end gap-[12px]">
                <label htmlFor="sim-chat-input" className="sr-only">
                  Pregunta o responde al mecánico
                </label>
                {/* Mismas medidas que el campo del tutor */}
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
                  className="block h-[5.9rem] min-w-0 flex-1 resize-none rounded-campo border-[1.5px] border-borde-fuerte bg-superficie px-[12px] py-2.5 leading-[1.35] text-tinta transition-colors duration-200 [overflow-wrap:anywhere] placeholder:text-tinta-suave placeholder-shown:h-auto placeholder-shown:min-h-[5.9rem] placeholder-shown:[field-sizing:content] hover:border-principal focus:border-principal md:h-[4.4rem] md:placeholder-shown:min-h-[4.4rem]"
                />
                <button
                  type="submit"
                  disabled={sending || evaluating || !input.trim()}
                  aria-label="Enviar pregunta"
                  className="btn-principal w-[50px] shrink-0 px-0 md:w-auto md:px-5"
                >
                  <Send className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">Preguntar</span>
                </button>
              </div>
            </form>
          </>
        )}
      </section>

      {/* Panel de decisión final para cerrar la visita y recibir retroalimentación */}
      {!feedbackResult ? (
        <section>
          <h2 className="text-seccion text-principal-fuerte [overflow-wrap:anywhere] md:text-seccion-ancha">
            Toma tu decisión como cliente para recibir retroalimentación
          </h2>
          <p className="mt-2 max-w-[62ch] text-cuerpo">
            {userQuestionCount === 0
              ? "Consejo: hazle al menos 1 o 2 preguntas al mecánico arriba antes de elegir qué autorizar."
              : `Ya hiciste ${userQuestionCount} ${
                  userQuestionCount === 1 ? "pregunta" : "preguntas"
                }. Cuando estés listo, elige qué harías en la vida real:`}
          </p>

          {evaluating ? (
            // Flota porque la página sube al final de la plática y aquí abajo no se vería
            <div
              role="status"
              className="fixed inset-x-4 bottom-[calc(var(--alto-menu)+var(--hueco-sello)+12px)] z-30 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-control border-2 border-principal bg-superficie px-4 py-3 text-cuerpo font-semibold leading-snug"
            >
              <Rueda className="h-6 w-6 text-principal-fuerte" />
              <span className="min-w-0 flex-1 basis-36">
                Analizando tus preguntas y tu decisión...
              </span>
            </div>
          ) : (
            // Las tres iguales a propósito: ningún color sugiere cuál conviene
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("accept_all")}
                className="btn-secundario gap-[8px] px-[12px]"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                Autorizar cotización completa
              </button>

              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("accept_partial")}
                className="btn-secundario gap-[8px] px-[12px]"
              >
                <SlidersHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
                Autorizar solo lo comprobado
              </button>

              <button
                type="button"
                disabled={sending}
                onClick={() => void handleFinishDecision("reject_second_opinion")}
                className="btn-secundario gap-[8px] px-[12px]"
              >
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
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
