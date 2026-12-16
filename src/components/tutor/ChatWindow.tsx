"use client";

import { useEffect, useRef, useState } from "react";
import { Send, BookOpen, Sparkles, Loader2, Trash2, MessageCircleQuestion } from "lucide-react";
import { ALL_LESSONS, getLessonBySlug } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { ChatMessage } from "@/types/simulator";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EmergencyAlert } from "@/components/tutor/EmergencyAlert";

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
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
    <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* Barra superior de contexto de lección */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
          <label htmlFor="tutor-lesson-select" className="text-xs font-bold text-slate-700">
            Contexto de lección:
          </label>
          <select
            id="tutor-lesson-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 sm:text-sm"
          >
            <option value="">Consulta general de mecánica</option>
            {ALL_LESSONS.map((lesson) => (
              <option key={lesson.slug} value={lesson.slug}>
                Lección {lesson.order}: {lesson.shortTitle}
              </option>
            ))}
          </select>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Limpiar chat
          </button>
        )}
      </div>

      {/* Área de mensajes */}
      <div
        className={`space-y-4 overflow-y-auto p-4 sm:p-5 ${
          compact ? "max-h-[420px] min-h-[280px]" : "max-h-[540px] min-h-[360px]"
        }`}
      >
        {messages.length === 0 ? (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
                <MessageCircleQuestion className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="text-sm leading-relaxed text-slate-700">
                <p className="font-bold text-slate-900">
                  ¡Hola! Soy tu Tutor de mecánica en español claro.
                </p>
                <p className="mt-1">
                  {activeLesson ? (
                    <>
                      Veo que estás en la{" "}
                      <strong className="font-semibold text-blue-800">
                        Lección {activeLesson.order}: {activeLesson.title}
                      </strong>
                      . Pregúntame cualquier término, síntoma o duda antes de ir al taller.
                    </>
                  ) : (
                    <>
                      Pregúntame sobre ruidos, testigos del tablero o qué pedir en el taller. No uso
                      palabras complicadas.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                Preguntas sugeridas para empezar
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendQuestion(suggestion)}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left text-xs font-medium leading-snug text-slate-800 transition hover:border-blue-300 hover:bg-blue-50/50 sm:text-sm"
                  >
                    &ldquo;{suggestion}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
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
          })
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
              Explicando en palabras sencillas...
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

      {/* Formulario de entrada (16px para evitar zoom automático en móviles) */}
      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-3 sm:p-4">
        <div className="flex items-end gap-2">
          <label htmlFor="tutor-chat-input" className="sr-only">
            Escribe tu duda de mecánica
          </label>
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
            className="min-h-[48px] flex-1 resize-none rounded-2xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Enviar pregunta"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Preguntar</span>
          </button>
        </div>
      </form>
    </div>
  );
}
