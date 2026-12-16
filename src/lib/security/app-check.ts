import type { NextRequest } from "next/server";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAppCheck } from "firebase-admin/app-check";

export interface AppCheckVerification {
  ok: boolean;
  errorMessage?: string;
}

function ensureFirebaseAdminInitialized() {
  if (getApps().length === 0) {
    const projectId =
      process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    initializeApp(projectId ? { projectId } : undefined);
  }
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
    ensureFirebaseAdminInitialized();
    await getAppCheck().verifyToken(token);
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        "La verificación de Firebase App Check no fue válida. Recarga la página e inténtalo de nuevo.",
    };
  }
}
