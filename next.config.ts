import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy: lista blanca de dónde puede cargar cosas la página.
 * - Scripts: solo de este sitio y de reCAPTCHA (usado por Firebase App Check).
 *   'unsafe-inline' es necesario para los scripts de hidratación de Next.js en páginas
 *   estáticas; el riesgo se compensa con que la app nunca inserta HTML externo (punto 15).
 * - Conexiones: solo a este sitio, a Firebase App Check y a reCAPTCHA.
 * - Nadie puede meter la página en un iframe (frame-ancestors 'none').
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.gstatic.com/recaptcha/",
  "font-src 'self'",
  `connect-src 'self' https://content-firebaseappcheck.googleapis.com https://firebaseinstallations.googleapis.com https://www.google.com/recaptcha/${isDev ? " ws: http://localhost:*" : ""}`,
  "frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Evita que otro sitio meta esta página en un iframe (clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // El navegador no "adivina" tipos de archivo
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Al salir a otro sitio solo se comparte el dominio, nunca la ruta completa
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Obliga HTTPS durante 2 años en este dominio (sin "preload" para poder revertirlo)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Bloquea APIs del navegador que la app no usa
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
