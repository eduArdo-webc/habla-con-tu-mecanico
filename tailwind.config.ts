import type { Config } from "tailwindcss";

/** Los valores viven en src/app/globals.css: cambia ahí un color y cambia en toda la página. */
const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  future: { hoverOnlyWhenSupported: true }, // en pantallas táctiles el hover no se queda pegado
  theme: {
    extend: {
      colors: {
        fondo: color("fondo"),
        superficie: color("superficie"),
        suave: color("suave"),
        tinta: { DEFAULT: color("tinta"), suave: color("tinta-suave") },
        principal: { DEFAULT: color("principal"), fuerte: color("principal-fuerte") },
        acento: color("acento"),
        borde: { DEFAULT: color("borde"), fuerte: color("borde-fuerte") },
        apagado: { DEFAULT: color("apagado"), texto: color("apagado-texto") },
        arena: color("arena"), // solo consejos y ejemplos, nunca avisos
        // Semáforo: solo para avisos y resultados, nunca como decoración
        bien: {
          DEFAULT: color("bien"),
          suave: color("bien-suave"),
          borde: color("bien-borde"),
          fuerte: color("bien-fuerte"),
        },
        cuidado: {
          DEFAULT: color("cuidado"),
          suave: color("cuidado-suave"),
          borde: color("cuidado-borde"),
          fuerte: color("cuidado-fuerte"),
        },
        peligro: {
          DEFAULT: color("peligro"),
          suave: color("peligro-suave"),
          borde: color("peligro-borde"),
          fuerte: color("peligro-fuerte"),
        },
      },
      fontFamily: {
        texto: ["var(--font-texto)", "system-ui", "sans-serif"],
      },
      fontSize: {
        portada: ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.015em" }],
        "portada-ancha": ["3.125rem", { lineHeight: "1.06", letterSpacing: "-0.015em" }],
        pagina: ["1.875rem", { lineHeight: "1.15", letterSpacing: "-0.012em" }],
        "pagina-ancha": ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.012em" }],
        seccion: ["1.625rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "seccion-ancha": ["1.875rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        fila: ["1.1875rem", { lineHeight: "1.25" }],
        subtitulo: ["1.25rem", { lineHeight: "1.3" }],
        cuerpo: ["1.125rem", { lineHeight: "1.55" }],
        apoyo: ["1rem", { lineHeight: "1.45" }],
        nota: ["min(0.875rem, 16px)", { lineHeight: "1.3" }],
        marca: ["min(1.1875rem, 24px)", { lineHeight: "1.15" }],
      },
      borderRadius: {
        tramo: "0.1875rem",
        etiqueta: "0.375rem",
        campo: "0.5rem",
        control: "0.5rem",
        panel: "0.875rem",
        burbuja: "1.125rem",
      },
      keyframes: {
        estacionar: { from: { transform: "translateX(56px)" }, to: { transform: "translateX(0)" } },
        rodar: { from: { transform: "rotate(115deg)" }, to: { transform: "rotate(0deg)" } },
        girar: { to: { transform: "rotate(360deg)" } },
        aparecer: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "none" },
        },
        desplegar: {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "none" },
        },
        encender: {
          from: { opacity: "0", transform: "scale(0.8)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        estacionar: "estacionar 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        rodar: "rodar 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        girar: "girar 1.1s linear infinite",
        aparecer: "aparecer 180ms ease-out both",
        desplegar: "desplegar 220ms ease-out both",
        encender: "encender 240ms cubic-bezier(0.2, 0.8, 0.2, 1) 120ms both",
      },
    },
  },
  plugins: [],
};

export default config;
