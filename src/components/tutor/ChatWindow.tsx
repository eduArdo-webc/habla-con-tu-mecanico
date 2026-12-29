"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Car,
  ChevronDown,
  Disc3,
  FileText,
  Gauge,
  Package,
  Send,
  ShieldCheck,
  Trash2,
  Wrench,
} from "lucide-react";
import { ALL_LESSONS, getLessonBySlug } from "@/lib/course/lessons";
import { progressRepository } from "@/lib/storage/progress";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { ChatMessage } from "@/types/simulator";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EmergencyAlert } from "@/components/tutor/EmergencyAlert";
import { LogoMark } from "@/components/layout/LogoMark";
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import { Ficha } from "@/components/ui/Ficha";
import { Rueda } from "@/components/ui/Rueda";

type Sugerencia = { icono: LucideIcon; texto: string };

const GENERAL_SUGGESTIONS: Sugerencia[] = [
  { icono: Disc3, texto: "Mi carro hace un chillido agudo al frenar, ¿qué puede ser?" },
  {
    icono: Gauge,
    texto: "Se prendió el testigo amarillo de Check Engine, ¿qué le pregunto al mecánico?",
  },
  { icono: Wrench, texto: "¿Qué diferencia hay entre afinación menor y mayor?" },
  { icono: Package, texto: "¿Cómo pido mis refacciones viejas sin verme grosero?" },
];

const LESSON_SUGGESTIONS: Record<string, Sugerencia[]> = {
  "partes-basicas-del-carro": [
    { icono: Car, texto: "¿Cómo sé si falla la batería o el alternador?" },
    { icono: Car, texto: "¿Para qué sirve el anticongelante y cada cuándo se revisa?" },
  ],
  "testigos-del-tablero": [
    { icono: Gauge, texto: "¿Puedo manejar si el testigo de Check Engine está fijo en amarillo?" },
    { icono: Gauge, texto: "Se prendió el testigo rojo de temperatura, ¿qué hago ahorita?" },
  ],
  "frenos-balatas-discos-rectificado": [
    { icono: Disc3, texto: "¿Cuándo sí es necesario rectificar los discos y cuándo no?" },
    { icono: Disc3, texto: "¿Por qué no debo cambiar balatas de una sola rueda?" },
  ],
  "servicio-y-afinacion": [
    {
      icono: Wrench,
      texto: "Me quieren cobrar lavado de inyectores y 3 aditivos en mi servicio, ¿conviene?",
    },
    { icono: Wrench, texto: "¿Qué diferencia hay entre aceite mineral y sintético?" },
  ],
  "como-leer-una-cotizacion": [
    { icono: FileText, texto: "¿Cómo detecto si me están cobrando doble mano de obra?" },
    { icono: FileText, texto: "Mi cotización dice 'Insumos varios $850', ¿qué debo preguntar?" },
  ],
  "tus-derechos-como-cliente": [
    {
      icono: ShieldCheck,
      texto: "El taller hizo un trabajo extra sin avisarme, ¿estoy obligado a pagarlo?",
    },
    { icono: ShieldCheck, texto: "¿Qué papeles necesito guardar por si debo acudir a PROFECO?" },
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
    // Al abrir la página no se baja: taparía el título
    if (messages.length === 0 && !compact) return;
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Una alerta de emergencia se lee desde su título; lo demás baja al último mensaje
    const alerta = loading ? null : alertaRef.current;
    (alerta ?? bottomRef.current)?.scrollIntoView({
      behavior: sinMovimiento ? "auto" : "smooth",
      block: alerta ? "start" : "nearest",
    });
  }, [messages, loading, compact]);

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
      className={`-mx-4 bg-superficie text-cuerpo md:mx-0 md:overflow-hidden md:rounded-panel md:border md:border-borde ${
        compact ? "" : "lg:grid lg:grid-cols-[320px_minmax(0,1fr)]"
      }`}
    >
      {/* Tema: arriba y, en el tutor de computadora, a la izquierda */}
      <div
        className={`border-b border-borde px-4 py-3.5 md:px-5 md:py-4 ${
          compact ? "" : "lg:border-b-0 lg:border-r lg:py-5"
        }`}
      >
        <label htmlFor="tutor-lesson-select" className="mb-1.5 block font-bold">
          Tema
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
          className={`space-y-7 overflow-y-auto px-4 pb-1 pt-5 focus-visible:-outline-offset-4 md:px-6 md:pt-6 ${
            compact ? "max-h-[420px] min-h-[280px]" : "max-h-[540px] min-h-[360px] lg:px-8 lg:pt-7"
          }`}
        >
          {messages.length === 0 ? (
            <div className="space-y-7">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
                <LogoMark className="h-11 w-11 shrink-0" />
                <div className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">
                  <p className="text-subtitulo font-bold text-principal-fuerte">
                    ¡Hola! ¿Qué le pasa a tu carro?
                  </p>
                  <p className="mt-1 max-w-[62ch]">
                    {activeLesson ? (
                      <>
                        Estás en la{" "}
                        <strong className="font-bold">
                          Lección {activeLesson.order}: {activeLesson.title}
                        </strong>
                        .
                      </>
                    ) : (
                      "Cuéntamelo con tus palabras."
                    )}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-3 text-fila font-bold text-principal-fuerte">Toca una pregunta</p>
                {/* Dos columnas en computadora; con el texto agrandado, una */}
                <div
                  className={`grid gap-3 ${
                    compact
                      ? ""
                      : "md:grid-cols-[repeat(auto-fit,minmax(min(100%,max(15rem,40%)),1fr))]"
                  }`}
                >
                  {suggestions.map(({ icono, texto }) => (
                    <button
                      key={texto}
                      type="button"
                      onClick={() => void sendQuestion(texto)}
                      className="flex min-h-[60px] min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-panel border-[1.5px] border-borde bg-superficie px-[14px] py-2.5 text-left font-semibold leading-[1.35] transition-colors duration-200 hover:border-principal active:bg-suave"
                    >
                      <Ficha icono={icono} tono="adorno" />
                      <span className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">
                        {texto}
                      </span>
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
                        ? "min-w-0 max-w-[max(86%,min(18rem,100%))] rounded-burbuja rounded-br-[4px] bg-principal px-[18px] py-3 text-fila font-semibold text-white md:max-w-[min(86%,480px)]"
                        : "w-full min-w-0 max-w-[640px]"
                    }
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-[1.35] [overflow-wrap:anywhere]">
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
            {/* Vacío, crece con la letra agrandada para que el ejemplo se lea completo */}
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
              placeholder="Escribe tu duda. Ej. rechina al frenar"
              className="block h-[4.6rem] min-w-0 flex-1 resize-none rounded-campo border-[1.5px] border-borde-fuerte bg-superficie px-[12px] py-2.5 leading-[1.35] text-tinta transition-colors duration-200 [overflow-wrap:anywhere] placeholder:text-tinta-suave placeholder-shown:h-auto placeholder-shown:min-h-[4.6rem] placeholder-shown:[field-sizing:content] hover:border-principal focus:border-principal"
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
