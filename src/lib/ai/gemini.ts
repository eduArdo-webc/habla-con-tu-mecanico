import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw new Error(
      "Falta configurar GEMINI_API_KEY en el servidor (.env.local en desarrollo o Secret Manager en Firebase App Hosting)."
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: apiKey.trim(),
      // Gemini a veces responde 503 ("alta demanda") por unos segundos: se reintenta solo
      // antes de mostrar un error. Máximo 3 intentos en total.
      httpOptions: { retryOptions: { attempts: 3 } },
    });
  }
  return cachedClient;
}

export function getGeminiModelName(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured || configured === "gemini-2.5-flash") {
    return "gemini-3.5-flash-lite";
  }
  return configured;
}
