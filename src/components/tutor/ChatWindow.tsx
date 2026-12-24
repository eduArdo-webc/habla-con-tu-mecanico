"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Send, Trash2 } from "lucide-react";
import { ALL_LESSONS, getLessonBySlug } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { ChatMessage } from "@/types/simulator";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EmergencyAlert } from "@/components/tutor/EmergencyAlert";
import { LogoMark } from "@/components/layout/LogoMark";
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import { Rueda } from "@/components/ui/Rueda";

const GENERAL_SUGGESTIONS = [
  "Mi carro hace un chillido agudo al frenar, ¿qué puede ser?",
  "Se prendió el testigo amarillo de Check Engine, ¿qué le pregunto al mecánico?",
  "¿Qué diferencia hay entre afinación menor y mayor?",
  "¿Cómo pido mis refacciones viejas sin verme grosero?",
];

const LESSON_SUGGESTIONS: Record<string, string[]> = {
  "partes-basicas-del-carro": [
    "¿Cómo sé si falla la batería o el alternador?",
    "¿Para qué sirve el anticongelante y cada cuándo se revisa?",
  ],
  "testigos-del-tablero": [
    "¿Puedo manejar si el testigo de Check Engine está fijo en amarillo?",
    "Se prendió el testigo rojo de temperatura, ¿qué hago ahorita?",
  ],
  "frenos-balatas-discos-rectificado": [
    "¿Cuándo sí es necesario rectificar los discos y cuándo no?",
    "¿Por qué no debo cambiar balatas de una sola rueda?",
  ],
  "servicio-y-afinacion": [
    "Me quieren cobrar lavado de inyectores y 3 aditivos en mi servicio, ¿conviene?",
    "¿Qué diferencia hay entre aceite mineral y sintético?",
  ],
  "como-leer-una-cotizacion": [
    "¿Cómo detecto si me están cobrando doble mano de obra?",
    "Mi cotización dice 'Insumos varios $850', ¿qué debo preguntar?",
  ],
  "tus-derechos-como-cliente": [
    "El taller hizo un trabajo extra sin avisarme, ¿estoy obligado a pagarlo?",
    "¿Qué papeles necesito guardar por si debo acudir a PROFECO?",
  ],
};

interface ChatWindowProps {
  initialLessonSlug?: string | null;
  compact?: boolean;
}

export function ChatWindow({ initialLessonSlug, compact = false }: ChatWindowProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const alertaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialLessonSlug && getLessonBySlug(initialLessonSlug)) {
      setSelectedSlug(initialLessonSlug);
      return;
    }
    const saved = progressRepository.getState().currentLessonSlug;
    if (saved && getLessonBySlug(saved)) {
      setSelectedSlug(saved);
    }
  }, [initialLessonSlug]);

  useEffect(() => {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Una alerta de emergencia se lee desde su título; lo demás baja al último mensaje
    const alerta = loading ? null : alertaRef.current;
    (alerta ?? bottomRef.current)?.scrollIntoView({
      behavior: sinMovimiento ? "auto" : "smooth",
      block: alerta ? "start" : "nearest",
    });
  }, [messages, loading]);

  const activeLesson = selectedSlug ? getLessonBySlug(selectedSlug) : undefined;
  const suggestions = (selectedSlug && LESSON_SUGGESTIONS[selectedSlug]) || GENERAL_SUGGESTIONS;

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    // El servidor solo usa los últimos turnos; mandar solo esos mantiene la petición pequeña
    const historyForApi = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const headers = await buildProtectedHeaders();
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: trimmed,
          lessonSlug: selectedSlug || null,
          history: historyForApi,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || "No se pudo obtener respuesta del Tutor IA.");
      }

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content: data.reply,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar al Tutor IA. Intenta de nuevo."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    // En celular llega a las orillas: de la pantalla en /tutor y del panel en la lección
    <div
      className={`-mx-4 bg-superficie text-cuerpo md:mx-0 md:overflow-hidden md:border md:border-borde ${
        compact
          ? "md:rounded-control"
          : "md:rounded-panel lg:grid lg:grid-cols-[320px_minmax(0,1fr)]"
      }`}
    >
      {/* Contexto de lección: arriba y, en el tutor de computadora, a la izquierda */}
      <div
        className={`border-b border-borde px-4 py-3.5 md:px-5 md:py-4 ${
          compact ? "" : "lg:border-b-0 lg:border-r lg:bg-fondo lg:py-5"
        }`}
      >
        <label htmlFor="tutor-lesson-select" className="mb-1.5 block font-bold">
          Contexto de lección:
        </label>
        <div className="relative">
          <select
            id="tutor-lesson-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="block min-h-[48px] w-full appearance-none truncate rounded-campo border-[1.5px] border-borde-fuerte bg-superficie py-2.5 pl-3 pr-9 font-medium leading-snug text-tinta transition-colors duration-200 hover:border-principal focus:border-principal"
          >
            <option value="">Consulta general de mecánica</option>
            {ALL_LESSONS.map((lesson) => (
              <option key={lesson.slug} value={lesson.slug}>
                Lección {lesson.order}: {lesson.shortTitle}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-principal"
            aria-hidden="true"
          />
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="btn-discreto -ml-[11px] mt-2"
          >
            <Trash2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            Limpiar chat
          </button>
        )}
      </div>

      <div className="min-w-0">
        {/* Área de mensajes */}
        <div
          className={`space-y-[22px] overflow-y-auto px-4 pb-1 pt-5 focus-visible:-outline-offset-4 md:px-6 md:pt-6 ${
            compact ? "max-h-[420px] min-h-[280px]" : "max-h-[540px] min-h-[360px] lg:px-8 lg:pt-7"
          }`}
        >
          {messages.length === 0 ? (
            <div className="space-y-[22px]">
              <div className="flex flex-wrap items-start gap-2.5">
                <LogoMark className="h-9 w-9 shrink-0" />
                <div className="min-w-0 flex-1 basis-36">
                  <p className="text-subtitulo font-bold">
                    ¡Hola! Soy tu Tutor de mecánica en español claro.
                  </p>
                  <p className="mt-1 max-w-[62ch]">
                    {activeLesson ? (
                      <>
                        Veo que estás en la{" "}
                        <strong className="font-bold">
                          Lección {activeLesson.order}: {activeLesson.title}
                        </strong>
                        . Pregúntame cualquier término, síntoma o duda antes de ir al taller.
                      </>
                    ) : (
                      <>
                        Pregúntame sobre ruidos, testigos del tablero o qué pedir en el taller. No
                        uso palabras complicadas.
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 font-bold">Preguntas sugeridas para empezar</p>
                <div
                  className={`grid gap-px border-y border-borde bg-borde ${
                    compact ? "" : "md:grid-cols-2"
                  }`}
                >
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void sendQuestion(suggestion)}
                      className="fila min-h-[52px] flex-nowrap items-center gap-3 px-2 py-2.5 leading-[1.4] md:px-3"
                    >
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        &ldquo;{suggestion}&rdquo;
                      </span>
                      <ChevronRight
                        className="fila-flecha h-5 w-5 shrink-0 text-principal"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              const isEmergency =
                !isUser && msg.content.trim().startsWith("🛑 No manejes el carro");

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
                        : "w-full min-w-0 max-w-[640px]"
                    }
                  >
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
            })
          )}

          {loading && (
            <div
              role="status"
              className="flex min-h-9 animate-aparecer flex-wrap items-center gap-2.5 font-medium text-tinta-suave"
            >
              <Rueda className="h-9 w-9 text-principal-fuerte" />
              <span className="min-w-0 flex-1 basis-36">Explicando en palabras sencillas...</span>
            </div>
          )}

          {error && (
            <div className="max-w-[640px]">
              <AvisoServicio>{error}</AvisoServicio>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Formulario de entrada (más de 16px para evitar zoom automático en móviles) */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-borde px-[12px] py-2.5 md:px-5 md:py-3.5"
        >
          <div className="flex items-end gap-[12px]">
            <label htmlFor="tutor-chat-input" className="sr-only">
              Escribe tu duda de mecánica
            </label>
            {/* Vacío, crece con la letra agrandada para que el ejemplo se lea completo. El relleno va en
                px para dejarle más lugar */}
            <textarea
              id="tutor-chat-input"
              rows={2}
              maxLength={1200}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              placeholder="Escribe tu duda (ej. ¿Qué significa si huele a gasolina o rechina al frenar?)"
              className="block h-[5.9rem] min-w-0 flex-1 resize-none rounded-campo border-[1.5px] border-borde-fuerte bg-superficie px-[12px] py-2.5 leading-[1.35] text-tinta transition-colors duration-200 [overflow-wrap:anywhere] placeholder:text-tinta-suave placeholder-shown:h-auto placeholder-shown:min-h-[5.9rem] placeholder-shown:[field-sizing:content] hover:border-principal focus:border-principal md:h-[4.4rem] md:placeholder-shown:min-h-[4.4rem]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar pregunta"
              className="btn-principal w-[50px] shrink-0 px-0 md:w-auto md:px-5"
            >
              <Send className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Preguntar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
