import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

export const KB = 1024;
export const MB = 1024 * KB;

type ReadResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

function fail(status: number, error: string): { ok: false; response: NextResponse } {
  return { ok: false, response: NextResponse.json({ error }, { status }) };
}

/**
 * Lee el cuerpo JSON de una petición con un límite duro de tamaño y lo valida con un esquema.
 *
 * - Rechaza (413) si Content-Length declara más de maxBytes.
 * - Lee el stream por partes y corta en cuanto se pasa de maxBytes, aunque el cliente
 *   no mande Content-Length o mienta en él (así no se carga a memoria un cuerpo gigante).
 * - Rechaza (400) JSON mal formado o que no cumpla el esquema (tipos, longitudes, valores permitidos).
 */
export async function readJsonBody<S extends z.ZodType>(
  req: NextRequest,
  schema: S,
  maxBytes: number
): Promise<ReadResult<z.infer<S>>> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return fail(415, "Solicitud inválida.");
  }

  const tooLarge = "La solicitud es demasiado grande.";
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    return fail(413, tooLarge);
  }

  if (!req.body) return fail(400, "Solicitud inválida.");

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel();
        return fail(413, tooLarge);
      }
      chunks.push(value);
    }
  } catch {
    return fail(400, "Solicitud inválida.");
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return fail(400, "Solicitud inválida.");
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return fail(400, "Solicitud inválida.");
  }
  return { ok: true, data: parsed.data };
}

// ------------------------------------------------------------------
// Esquemas de entrada de la API.
// Los límites de aquí son "duros" (tipo y tamaño máximo absoluto); las rutas
// aplican además sus límites amigables con mensajes para el usuario.
// ------------------------------------------------------------------

const chatTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(8000),
});

// Las pestañas viejas todavía mandan `lessonSlug`: zod descarta los campos que no están aquí
export const tutorRequestSchema = z.object({
  message: z.string().max(5000),
  history: z.array(chatTurnSchema).max(20).optional(),
});

export const simulatorRequestSchema = z.object({
  scenarioId: z.string().max(80),
  mode: z.enum(["chat", "feedback"]).optional(),
  message: z.string().max(5000).optional(),
  history: z.array(chatTurnSchema).max(20).optional(),
  decision: z.enum(["accept_all", "accept_partial", "reject_second_opinion"]).optional(),
});

export const reviewerRequestSchema = z.object({
  brand: z.string().max(200).optional(),
  model: z.string().max(200).optional(),
  year: z.string().max(20).optional(),
  quoteText: z.string().max(10000).optional(),
  imageBase64: z.string().max(4300 * KB).optional(),
  imageMimeType: z.string().max(50).optional(),
});

// Tamaños máximos del cuerpo completo de cada ruta
export const MAX_CHAT_BODY_BYTES = 256 * KB;
// Vercel rechaza cuerpos de más de 4.5 MB; se corta antes con un mensaje claro
export const MAX_REVIEWER_BODY_BYTES = 4400 * KB;
