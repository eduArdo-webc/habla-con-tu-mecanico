import { NextResponse, type NextRequest } from "next/server";
import { getGeminiClient, getGeminiModelName } from "@/lib/ai/gemini";
import {
  buildSimulatorFeedbackPrompt,
  buildSimulatorRoleplayPrompt,
  QUOTE_PRICE_DISCLAIMER,
} from "@/lib/ai/prompts";
import { verifyAppCheckRequest } from "@/lib/security/app-check";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getInternalScenarioById } from "@/lib/simulator/scenarios";
import type { UserDecision } from "@/types/simulator";

interface IncomingTurn {
  role: "user" | "assistant";
  content: string;
}

interface SimulatorRequestBody {
  scenarioId?: string;
  mode?: "chat" | "feedback";
  message?: string;
  history?: IncomingTurn[];
  decision?: UserDecision;
}

const MAX_MSG_CHARS = 1000;
const MAX_TURNS = 16;

export async function POST(req: NextRequest) {
  const appCheck = await verifyAppCheckRequest(req);
  if (!appCheck.ok) {
    return NextResponse.json({ error: appCheck.errorMessage }, { status: 401 });
  }

  const rate = checkRateLimit(req, "chat");
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Has enviado muchos mensajes seguidos. Espera ${rate.retryAfterSeconds} segundos e inténtalo de nuevo.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: SimulatorRequestBody;
  try {
    body = (await req.json()) as SimulatorRequestBody;
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const scenario = body.scenarioId ? getInternalScenarioById(body.scenarioId) : undefined;
  if (!scenario) {
    return NextResponse.json({ error: "Escenario no encontrado." }, { status: 404 });
  }

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .slice(-MAX_TURNS)
        .filter(
          (t) =>
            (t.role === "user" || t.role === "assistant") &&
            typeof t.content === "string" &&
            t.content.trim().length > 0
        )
    : [];

  const ai = getGeminiClient();
  const model = getGeminiModelName();

  if (body.mode === "feedback") {
    const decision: UserDecision =
      body.decision === "accept_all" ||
      body.decision === "accept_partial" ||
      body.decision === "reject_second_opinion"
        ? body.decision
        : "accept_partial";

    const transcriptText =
      safeHistory.length > 0
        ? safeHistory
            .map((t) =>
              t.role === "assistant"
                ? `Mecánico (${scenario.mechanicName}): ${t.content}`
                : `Cliente (Usuario): ${t.content}`
            )
            .join("\n\n")
        : `Mecánico (${scenario.mechanicName}): ${scenario.openingLine}\n\n(El usuario tomó su decisión directa sin hacer preguntas adicionales).`;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Transcripción completa de la visita simulada:\n"""\n${transcriptText}\n"""\n\nGenera la retroalimentación educativa final para el usuario.`,
              },
            ],
          },
        ],
        config: {
          systemInstruction: buildSimulatorFeedbackPrompt(scenario, decision),
          temperature: 0.35,
          maxOutputTokens: 1300,
        },
      });

      let feedback =
        response.text?.trim() ||
        "No se pudo generar la retroalimentación en este momento. Intenta de nuevo.";

      if (/\$\s*\d/.test(feedback) && !feedback.includes(QUOTE_PRICE_DISCLAIMER)) {
        feedback = `${feedback}\n\n${QUOTE_PRICE_DISCLAIMER}`;
      }

      return NextResponse.json({
        feedback,
        honestyProfile: scenario.honestyProfile,
      });
    } catch (err) {
      console.error("[/api/simulador feedback] Error:", err);
      return NextResponse.json(
        { error: "Hubo un problema al generar tu retroalimentación. Intenta nuevamente." },
        { status: 500 }
      );
    }
  }

  // Modo conversación con el mecánico (roleplay)
  const userMessage = (body.message ?? "").trim();
  if (!userMessage) {
    return NextResponse.json(
      { error: "Escribe qué quieres decirle o preguntarle al mecánico." },
      { status: 400 }
    );
  }
  if (userMessage.length > MAX_MSG_CHARS) {
    return NextResponse.json(
      { error: `Tu mensaje es muy largo (máximo ${MAX_MSG_CHARS} caracteres).` },
      { status: 400 }
    );
  }

  const contents = [
    ...safeHistory.map((t) => ({
      role: t.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: t.content.slice(0, 1800) }],
    })),
    {
      role: "user" as const,
      parts: [{ text: userMessage }],
    },
  ];

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: buildSimulatorRoleplayPrompt(scenario),
        temperature: 0.55,
        maxOutputTokens: 450,
      },
    });

    const reply =
      response.text?.trim() ||
      "Perdón, no le escuché bien con el ruido aquí en el taller. ¿Me repite su pregunta?";

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[/api/simulador chat] Error:", err);
    return NextResponse.json(
      { error: "Hubo un problema al responder en el simulador. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
