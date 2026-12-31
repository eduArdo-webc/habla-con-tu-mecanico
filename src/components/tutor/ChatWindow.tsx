"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Car, Disc3, Droplet, FileText, Send, Trash2 } from "lucide-react";
import { buildProtectedHeaders } from "@/lib/security/app-check-client";
import type { ChatMessage } from "@/types/simulator";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";
import { EmergencyAlert } from "@/components/tutor/EmergencyAlert";
import { LogoMark } from "@/components/layout/LogoMark";
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import { Ficha } from "@/components/ui/Ficha";
import { Rueda } from "@/components/ui/Rueda";

type Sugerencia = { icono: LucideIcon; texto: string };

const SUGERENCIAS: Sugerencia[] = [
  { icono: Disc3, texto: "Mi carro rechina al frenar, ¿qué puede ser?" },
  { icono: Droplet, texto: "¿Cada cuánto se cambia el aceite?" },
  { icono: Car, texto: "¿Qué reviso antes de comprar un carro usado?" },
  { icono: FileText, texto: "¿Cómo sé si una cotización es justa?" },
];

interface ChatWindowProps {
  compact?: boolean;
}

export function ChatWindow({ compact = false }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const alertaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Al abrir no se baja: taparía el título y el saludo
    if (messages.length === 0) return;
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Una alerta de emergencia se lee desde su título; lo demás baja al último mensaje
    const alerta = loading ? null : alertaRef.current;
    (alerta ?? bottomRef.current)?.scrollIntoView({
      behavior: sinMovimiento ? "auto" : "smooth",
      block: alerta ? "start" : "nearest",
    });
  }, [messages, loading]);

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
    <div className="-mx-4 bg-superficie text-cuerpo md:mx-0 md:overflow-hidden md:rounded-panel md:border md:border-borde">
      {messages.length > 0 && (
        <div className="flex justify-end border-b border-borde px-[4px] py-1 md:px-2">
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="btn-discreto"
          >
            <Trash2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            Limpiar chat
          </button>
        </div>
      )}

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
                    ¡Hola! Pregúntame lo que sea de tu carro
                  </p>
                  <p className="mt-1 max-w-[62ch]">Cuéntamelo con tus palabras.</p>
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
                  {SUGERENCIAS.map(({ icono, texto }) => (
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
              Escribe tu duda del carro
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
