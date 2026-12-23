import type { Config } from "tailwindcss";

/** Los valores viven en src/app/globals.css: cambia ahí un color y cambia en toda la página. */
const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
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
      keyframes: {
        estacionar: {
          from: { transform: "translateX(56px)" },
          to: { transform: "translateX(0)" },
        },
        rodar: {
          from: { transform: "rotate(115deg)" },
          to: { transform: "rotate(0deg)" },
        },
      },
      animation: {
        estacionar: "estacionar 1.1s cubic-bezier(0.16, 1, 0.3, 1) both",
        rodar: "rodar 1.1s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
