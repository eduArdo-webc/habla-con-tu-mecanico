import { avance } from "../guion.ts";
import type { NombreTestigo } from "../objetos/Tablero.tsx";
import { pasos, SALE, type Letrero } from "../objetos/tiempo.ts";

/** Guion del video de testigos: qué pasa en cada segundo. Todo se calcula a partir del tiempo. */
export const DURACION = 52;

export const LETREROS: Letrero[] = [
  { renglones: ["Al encender,", "todos prenden"], tramo: [-1, 6] },
  { renglones: ["Si uno se queda,", "mira su color"], tramo: [6.05, 9.95] },
  {
    renglones: ["Verde o azul:"],
    tramo: [10, 13.95],
    pastilla: { tipo: "bien", texto: "solo te avisa", desde: 10.7 },
  },
  {
    renglones: ["Amarillo:"],
    tramo: [14, 17.95],
    pastilla: { tipo: "cuidado", texto: "revísalo pronto", desde: 14.7 },
  },
  {
    renglones: ["Rojo:"],
    tramo: [18, 22.95],
    pastilla: { tipo: "alto", texto: "oríllate y apágalo", desde: 18.6 },
  },
  { renglones: ["Temperatura:", "no abras el tapón"], tramo: [23, 27.95] },
  { renglones: ["Presión de aceite:", "apaga el motor"], tramo: [28, 31.95] },
  { renglones: ["¿Freno de mano?", "O falta líquido"], tramo: [32, 35.95] },
  { renglones: ["Check Engine:", "pide el código"], tramo: [36, 40.95] },
  {
    renglones: ["¿Parpadea?"],
    tramo: [41, 46.95],
    pastilla: { tipo: "alto", texto: "trátalo como rojo", desde: 42.2 },
  },
  { renglones: ["Primero el escáner,", "luego las piezas"], tramo: [47, 99] },
];

/** Código de ejemplo de la lección. */
export const CODIGO = "P0301";

/** Cuándo empieza a entrar cada escena. */
export const ESCENAS = {
  tablero: 0,
  carretera: 19.2,
  temperatura: 22.65,
  aceite: 27.65,
  freno: 31.65,
  escaner: 35.65,
  parpadeo: 40.65,
  final: 45.95,
} as const;

/** Segundos donde el video guarda un cuadro completo: al cambiar de escena. */
export const COMPLETOS = Object.values(ESCENAS)
  .slice(1)
  .map((desde) => desde + SALE);

// ---- Tablero, segundos 0 a 20 ----

/** Qué tan prendido está cada testigo. Prenden juntos y despacio; nada destella. */
export const luces = (s: number): Partial<Record<NombreTestigo, number>> => {
  const todos = avance(s, [0.35, 1.25]) - avance(s, [3.9, 5]);
  const motor = pasos(s, 0, [
    [0.35, 1.25, 1],
    [9.7, 10.4, 0],
    [14, 14.6, 1],
    [17.6, 18.2, 0],
  ]);
  const enAviso = (desde: number) => avance(s, [desde, desde + 0.6]) - avance(s, [13.4, 14]);
  return {
    aceite: todos,
    freno: todos,
    izquierda: todos,
    motor,
    derecha: Math.max(todos, enAviso(10.5)),
    luces: Math.max(todos, enAviso(11.9)),
    temperatura: Math.max(todos, avance(s, [18.1, 18.7])),
  };
};

/** Las agujas: el motor arranca y luego el carro ya va andando. */
export const agujas = (s: number) => ({
  revoluciones: pasos(s, 0, [
    [2.6, 3.8, 0.13],
    [9.8, 12.5, 0.29],
  ]),
  velocidad: avance(s, [10, 13]) * 0.37,
});

/** Luz que sube y baja despacio: un ciclo cada 2 segundos. */
export const parpadeo = (s: number) => {
  const t = Math.max(s - 41.6, 0);
  return 0.6 + 0.4 * Math.cos((t * 2 * Math.PI) / 2);
};
