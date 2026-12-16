import type { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutos

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function getClientIdentifier(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : (req.headers.get("x-real-ip") ?? "local");
  const sessionHeader = (req.headers.get("x-hctm-session") ?? "anon").slice(0, 64);
  return `${ip}::${sessionHeader}`;
}

export function checkRateLimit(req: NextRequest, scope: "chat" | "reviewer"): RateLimitResult {
  const defaultLimit = scope === "reviewer" ? 8 : 20;
  const envLimit =
    scope === "reviewer"
      ? Number(process.env.RATE_LIMIT_REVIEWER_MAX)
      : Number(process.env.RATE_LIMIT_CHAT_MAX);
  const maxRequests = Number.isFinite(envLimit) && envLimit > 0 ? envLimit : defaultLimit;

  const now = Date.now();
  const key = `${scope}::${getClientIdentifier(req)}`;

  // Limpieza oportunista para evitar crecimiento de memoria
  if (buckets.size > 2000) {
    for (const [k, entry] of buckets.entries()) {
      const valid = entry.timestamps.filter((t) => now - t < WINDOW_MS);
      if (valid.length === 0) buckets.delete(k);
      else buckets.set(k, { timestamps: valid });
    }
  }

  const entry = buckets.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}
