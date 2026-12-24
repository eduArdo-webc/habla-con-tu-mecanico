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
        rotulo: ["var(--font-rotulo)", "Impact", "sans-serif"],
        texto: ["var(--font-texto)", "system-ui", "sans-serif"],
      },
      fontSize: {
        portada: ["2.0625rem", { lineHeight: "1.05" }],
        "portada-ancha": ["3.375rem", { lineHeight: "1.05" }],
        pagina: ["1.75rem", { lineHeight: "1.1" }],
        "pagina-ancha": ["2.375rem", { lineHeight: "1.1" }],
        seccion: ["1.375rem", { lineHeight: "1.25" }],
        "seccion-ancha": ["1.5rem", { lineHeight: "1.25" }],
        fila: ["1.1875rem", { lineHeight: "1.25" }],
        subtitulo: ["1.125rem", { lineHeight: "1.35" }],
        cuerpo: ["1.0625rem", { lineHeight: "1.55" }],
        apoyo: ["0.9375rem", { lineHeight: "1.45" }],
        nota: ["min(0.8125rem, 16px)", { lineHeight: "1.3" }],
        marca: ["min(1.125rem, 24px)", { lineHeight: "1.15" }],
      },
      borderRadius: {
        tramo: "0.25rem",
        etiqueta: "0.5rem",
        campo: "0.625rem",
        control: "0.75rem",
        panel: "1rem",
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
