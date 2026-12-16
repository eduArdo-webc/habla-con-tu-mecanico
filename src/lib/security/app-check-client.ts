"use client";

import { getApps, initializeApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  getToken,
  type AppCheck,
} from "firebase/app-check";
import { getOrCreateAnonSessionId } from "@/lib/storage/progress";

let appCheckInstance: AppCheck | null = null;
let initAttempted = false;

function initClientAppCheck(): AppCheck | null {
  if (typeof window === "undefined") return null;
  if (appCheckInstance) return appCheckInstance;
  if (initAttempted) return null;
  initAttempted = true;

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY;

  if (!apiKey || !projectId || !appId || !siteKey) {
    return null;
  }

  try {
    const debugFlag = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG;
    if (debugFlag && debugFlag !== "false") {
      // Habilita token de depuración local de Firebase App Check cuando se configura explícitamente
      (
        self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }
      ).FIREBASE_APPCHECK_DEBUG_TOKEN = debugFlag === "true" ? true : debugFlag;
    }

    const app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            apiKey,
            authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId,
            appId,
          });

    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    return appCheckInstance;
  } catch {
    return null;
  }
}

export async function buildProtectedHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-hctm-session": getOrCreateAnonSessionId(),
  };

  const instance = initClientAppCheck();
  if (instance) {
    try {
      const tokenResult = await getToken(instance, false);
      if (tokenResult?.token) {
        headers["X-Firebase-AppCheck"] = tokenResult.token;
      }
    } catch {
      // Si falla la obtención del token en cliente, el servidor decidirá según FIREBASE_APP_CHECK_ENFORCE
    }
  }

  return headers;
}
