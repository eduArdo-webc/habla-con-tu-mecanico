import type { NextRequest } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";

export interface AppCheckVerification {
  ok: boolean;
  errorMessage?: string;
}

// Llaves públicas con las que Firebase firma los tokens. jose las guarda en memoria y las
// renueva sola (Firebase pide no guardarlas más de 6 horas).
const appCheckKeys = createRemoteJWKSet(
  new URL("https://firebaseappcheck.googleapis.com/v1/jwks"),
  { cacheMaxAge: 6 * 60 * 60 * 1000 }
);

/**
 * Verifica el token siguiendo los pasos oficiales de Firebase para backends propios:
 * https://firebase.google.com/docs/app-check/custom-resource-backend
 * No se usa firebase-admin porque Netlify no logra cargarlo dentro de la función.
 */
async function verifyToken(token: string): Promise<void> {
  // El App ID tiene la forma "1:<número de proyecto>:web:<id>"
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim();
  const projectNumber = appId?.match(/^1:(\d+):web:\w+$/)?.[1];
  if (!appId || !projectNumber) {
    throw new Error("NEXT_PUBLIC_FIREBASE_APP_ID falta o no es válido");
  }

  await jwtVerify(token, appCheckKeys, {
    algorithms: ["RS256"],
    typ: "JWT",
    issuer: `https://firebaseappcheck.googleapis.com/${projectNumber}`,
    audience: `projects/${projectNumber}`,
    subject: appId,
    requiredClaims: ["exp"],
  });
}

export async function verifyAppCheckRequest(req: NextRequest): Promise<AppCheckVerification> {
  // Falla cerrado: en producción App Check SIEMPRE se exige, aunque falte o esté mal la variable.
  // Solo en desarrollo local se puede desactivar con FIREBASE_APP_CHECK_ENFORCE distinto de "true".
  const isProduction = process.env.NODE_ENV === "production";
  const enforce = isProduction || process.env.FIREBASE_APP_CHECK_ENFORCE === "true";
  const token = req.headers.get("X-Firebase-AppCheck");

  if (!enforce) {
    return { ok: true };
  }

  if (!token) {
    return {
      ok: false,
      errorMessage:
        "No se pudo verificar la seguridad de la solicitud (App Check ausente). Recarga la página e inténtalo de nuevo.",
    };
  }

  try {
    await verifyToken(token);
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        "La verificación de Firebase App Check no fue válida. Recarga la página e inténtalo de nuevo.",
    };
  }
}
