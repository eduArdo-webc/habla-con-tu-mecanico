import { NextResponse, type NextRequest } from "next/server";
import { getGeminiClient, getGeminiModelName } from "@/lib/ai/gemini";
import { buildTutorSystemPrompt } from "@/lib/ai/prompts";
import { getLessonBySlug } from "@/lib/course/lessons";
import { verifyAppCheckRequest } from "@/lib/security/app-check";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { MAX_CHAT_BODY_BYTES, readJsonBody, tutorRequestSchema } from "@/lib/security/request";

const MAX_MESSAGE_CHARS = 1200;
const MAX_HISTORY_TURNS = 10;

export async function POST(req: NextRequest) {
  const appCheck = await verifyAppCheckRequest(req);
  if (!appCheck.ok) {
    return NextResponse.json({ error: appCheck.errorMessage }, { status: 401 });
  }

  const rate = checkRateLimit(req, "chat");
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Has enviado muchas consultas seguidas. Espera ${rate.retryAfterSeconds} segundos antes de volver a preguntar.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const parsed = await readJsonBody(req, tutorRequestSchema, MAX_CHAT_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;

  const userMessage = body.message.trim();
  if (!userMessage) {
    return NextResponse.json({ error: "Escribe una pregunta para el Tutor IA." }, { status: 400 });
  }

  if (userMessage.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json(
      {
        error: `Tu mensaje es muy largo (máximo ${MAX_MESSAGE_CHARS} caracteres). Resúmelo un poco para poder ayudarte mejor.`,
      },
      { status: 400 }
    );
  }

  const lesson = body.lessonSlug ? getLessonBySlug(body.lessonSlug) : undefined;
  const systemInstruction = buildTutorSystemPrompt(lesson);

  const safeHistory = (body.history ?? [])
    .slice(-MAX_HISTORY_TURNS)
    .filter((item) => item.content.trim().length > 0)
    .map((item) => ({
      role: item.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: item.content.slice(0, 2000) }],
    }));

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: getGeminiModelName(),
      contents: [
        ...safeHistory,
        {
          role: "user",
          parts: [{ text: userMessage }],
        },
      ],
      config: {
        systemInstruction,
        temperature: 0.4,
        maxOutputTokens: 900,
      },
    });

    const reply =
      response.text?.trim() ||
      "No pude generar una respuesta en este momento. Por favor intenta preguntar de nuevo.";

    const isEmergency = reply.startsWith("🛑 No manejes el carro");

    return NextResponse.json({
      reply,
      isEmergency,
      lessonContext: lesson ? { slug: lesson.slug, title: lesson.title } : null,
      remainingRequests: rate.remaining,
    });
  } catch (err) {
    console.error("[/api/tutor] Error al consultar Gemini:", err);
    return NextResponse.json(
      {
        error:
          "Hubo un problema al conectar con el Tutor IA. Verifica tu conexión o intenta de nuevo en unos segundos.",
      },
      { status: 500 }
    );
  }
}
