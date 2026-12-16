import { NextResponse, type NextRequest } from "next/server";
import { getGeminiClient, getGeminiModelName } from "@/lib/ai/gemini";
import { buildReviewerSystemPrompt, QUOTE_PRICE_DISCLAIMER } from "@/lib/ai/prompts";
import { verifyAppCheckRequest } from "@/lib/security/app-check";
import { validateServerBase64Image } from "@/lib/security/image-validator";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  MAX_REVIEWER_BODY_BYTES,
  readJsonBody,
  reviewerRequestSchema,
} from "@/lib/security/request";
import type { QuoteReviewResponse, TrafficLightStatus } from "@/types/reviewer";

const MAX_QUOTE_TEXT_CHARS = 3500;

function ensureRequiredFormatting(markdown: string): string {
  let result = markdown;
  if (!result.includes(QUOTE_PRICE_DISCLAIMER)) {
    if (result.includes("**Pregúntale a tu mecánico:**")) {
      result = result.replace(
        "**Pregúntale a tu mecánico:**",
        `${QUOTE_PRICE_DISCLAIMER}\n\n**Pregúntale a tu mecánico:**`
      );
    } else {
      result = `${result}\n\n${QUOTE_PRICE_DISCLAIMER}`;
    }
  }

  if (!result.includes("**Semáforo:**")) {
    result = result.replace(/(^|\n)([-*•]\s*)?(🟢|🟡|🔴)/, "$1**Semáforo:**\n$2$3");
  }

  return result;
}

function detectSemaphore(markdown: string): {
  semaphore?: TrafficLightStatus;
  verdict?: string;
} {
  const lines = markdown.split("\n").map((l) => l.trim());
  const semIdx = lines.findIndex((l) => l.includes("**Semáforo:**"));
  const searchSlice = semIdx >= 0 ? lines.slice(semIdx) : lines;
  const joined = searchSlice.join(" ");

  let semaphore: TrafficLightStatus | undefined;
  if (joined.includes("🔴")) semaphore = "red";
  else if (joined.includes("🟡")) semaphore = "yellow";
  else if (joined.includes("🟢")) semaphore = "green";

  const verdictLine = searchSlice.find(
    (l) => l.includes("🟢") || l.includes("🟡") || l.includes("🔴")
  );
  const verdict = verdictLine ? verdictLine.replace(/^[-*•\s]+/, "").trim() : undefined;

  return { semaphore, verdict };
}

export async function POST(req: NextRequest) {
  const appCheck = await verifyAppCheckRequest(req);
  if (!appCheck.ok) {
    return NextResponse.json({ error: appCheck.errorMessage }, { status: 401 });
  }

  const rate = checkRateLimit(req, "reviewer");
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Alcanzaste el límite temporal de revisiones. Espera ${rate.retryAfterSeconds} segundos antes de revisar otra cotización.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const parsed = await readJsonBody(req, reviewerRequestSchema, MAX_REVIEWER_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;

  const brand = (body.brand ?? "").trim().slice(0, 60);
  const model = (body.model ?? "").trim().slice(0, 80);
  const year = (body.year ?? "").trim().slice(0, 10);
  const quoteText = (body.quoteText ?? "").trim();
  const hasImage = Boolean(body.imageBase64 && body.imageMimeType);

  if (!quoteText && !hasImage) {
    return NextResponse.json(
      {
        error: "Escribe los conceptos de tu cotización o sube una foto clara para poder revisarla.",
      },
      { status: 400 }
    );
  }

  if (quoteText.length > MAX_QUOTE_TEXT_CHARS) {
    return NextResponse.json(
      {
        error: `El texto de la cotización es demasiado largo (máximo ${MAX_QUOTE_TEXT_CHARS} caracteres).`,
      },
      { status: 400 }
    );
  }

  const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

  if (hasImage && body.imageBase64 && body.imageMimeType) {
    const validation = validateServerBase64Image(body.imageBase64, body.imageMimeType);
    if (!validation.valid || !validation.cleanBase64) {
      const tooLarge = validation.error?.includes("demasiado pesada") ?? false;
      return NextResponse.json(
        { error: validation.error ?? "Imagen inválida." },
        { status: tooLarge ? 413 : 400 }
      );
    }
    parts.push({
      inlineData: {
        data: validation.cleanBase64,
        mimeType: body.imageMimeType,
      },
    });
  }

  const carSummary =
    brand || model || year
      ? `Datos del carro proporcionados en el formulario: Marca="${brand || "No especificada"}", Modelo="${model || "No especificado"}", Año="${year || "No especificado"}".`
      : "El usuario no llenó los campos separados de marca/modelo/año; verifica si los escribió dentro del texto o si aparecen legibles en la foto.";

  const textSummary = quoteText
    ? `Texto escrito por el usuario:\n"""\n${quoteText}\n"""`
    : "El usuario no escribió texto adicional; revisa únicamente la imagen adjunta.";

  parts.push({
    text: `${carSummary}\n\n${textSummary}\n\nAnaliza esta cotización siguiendo estrictamente tus reglas de validación y formato.`,
  });

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: getGeminiModelName(),
      contents: [
        {
          role: "user",
          parts,
        },
      ],
      config: {
        systemInstruction: buildReviewerSystemPrompt(),
        temperature: 0.3,
        maxOutputTokens: 1600,
      },
    });

    const rawText = (response.text ?? "").trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "No se pudo analizar la cotización. Intenta nuevamente." },
        { status: 500 }
      );
    }

    if (rawText.startsWith("[FALTA_INFO]")) {
      const cleanMessage = rawText.replace(/^\[FALTA_INFO\]\s*/i, "").trim();
      const payload: QuoteReviewResponse = {
        needsMoreInfo: true,
        missingInfoMessage: cleanMessage,
        formattedMarkdown: cleanMessage,
      };
      return NextResponse.json(payload);
    }

    const withFormatting = ensureRequiredFormatting(rawText);
    const { semaphore, verdict } = detectSemaphore(withFormatting);

    const payload: QuoteReviewResponse = {
      needsMoreInfo: false,
      formattedMarkdown: withFormatting,
      semaphore,
      verdict,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("[/api/revisor] Error al analizar cotización con Gemini:", err);
    return NextResponse.json(
      {
        error:
          "Hubo un problema al analizar tu cotización con la IA. Intenta de nuevo en unos segundos.",
      },
      { status: 500 }
    );
  }
}
