import type { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutos por IP
const GLOBAL_WINDOW_MS = 60 * 60 * 1000; // 1 hora para el tope global
const DEFAULT_GLOBAL_MAX_PER_HOUR = 300;

// Tope global por instancia: freno de costos aunque un atacante use muchas IPs
let globalTimestamps: number[] = [];

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function readPositiveIntEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/**
 * Obtiene la IP real del cliente.
 *
 * Netlify la manda en su propio header: CLIENT_IP_HEADER=x-nf-client-connection-ip.
 * Solo se lee si esa variable está configurada, porque en otro hosting ese header lo podría
 * inventar el cliente. Si está configurada y el header falta, NO se usa X-Forwarded-For:
 * todas esas peticiones comparten un mismo límite.
 *
 * Vercel SOBRESCRIBE X-Forwarded-For con la IP real del cliente (1 entrada: TRUSTED_PROXY_HOPS=1).
 * El balanceador de Google (Firebase App Hosting / Cloud Run), en cambio, AGREGA al final de
 * X-Forwarded-For "<ip-cliente>,<ip-balanceador>" (TRUSTED_PROXY_HOPS=2). Lo que esté antes lo pudo
 * escribir el propio cliente, así que nunca se toma la primera entrada.
 * TRUSTED_PROXY_HOPS indica cuántas entradas del final agregó infraestructura de confianza.
 *
 * No se usa ningún identificador enviado por el navegador: se podría cambiar en cada
 * petición para saltarse el límite.
 */
export function getClientIp(req: NextRequest): string {
  const platformHeader = process.env.CLIENT_IP_HEADER?.trim();
  if (platformHeader) {
    return req.headers.get(platformHeader)?.trim().slice(0, 64) || "desconocida";
  }

  const forwarded = req.headers.get("x-forwarded-for");
  if (!forwarded) return "local";

  const parts = forwarded
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "local";

  const hops = readPositiveIntEnv("TRUSTED_PROXY_HOPS", 1);
  const index = parts.length >= hops ? parts.length - hops : parts.length - 1;
  return parts[index].slice(0, 64);
}

function pruneBuckets(now: number) {
  for (const [k, entry] of buckets.entries()) {
    const valid = entry.timestamps.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) buckets.delete(k);
    else buckets.set(k, { timestamps: valid });
  }
}

export function checkRateLimit(req: NextRequest, scope: "chat" | "reviewer"): RateLimitResult {
  const maxRequests =
    scope === "reviewer"
      ? readPositiveIntEnv("RATE_LIMIT_REVIEWER_MAX", 8)
      : readPositiveIntEnv("RATE_LIMIT_CHAT_MAX", 20);
  const globalMax = readPositiveIntEnv(
    "RATE_LIMIT_GLOBAL_MAX_PER_HOUR",
    DEFAULT_GLOBAL_MAX_PER_HOUR
  );

  const now = Date.now();

  // 1) Tope global por hora
  globalTimestamps = globalTimestamps.filter((t) => now - t < GLOBAL_WINDOW_MS);
  if (globalTimestamps.length >= globalMax) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((GLOBAL_WINDOW_MS - (now - globalTimestamps[0])) / 1000)
    );
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  // 2) Límite por IP real
  if (buckets.size > 2000) pruneBuckets(now);

  const key = `${scope}::${getClientIp(req)}`;
  const entry = buckets.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000));
    buckets.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });
  globalTimestamps.push(now);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}
