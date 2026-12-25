import { avance } from "../guion.ts";
import { pasos, SALE, type Letrero } from "../objetos/tiempo.ts";

/** Guion del video de cotización: qué pasa en cada segundo. Todo se calcula a partir del tiempo. */
export const DURACION = 52;

export const LETREROS: Letrero[] = [
  { renglones: ["Con un solo precio", "no puedes comparar"], tramo: [-1, 5.95] },
  { renglones: ["1. Tu carro", "y la fecha"], tramo: [6, 9.95] },
  { renglones: ["2. Cada pieza", "y su calidad"], tramo: [10, 14.95] },
  { renglones: ["3. Mano de obra", "aparte"], tramo: [15, 18.95] },
  { renglones: ["4. ¿Ya incluye", "el IVA?"], tramo: [19, 22.95] },
  { renglones: ["5. Entrega", "y garantía"], tramo: [23, 27.95] },
  { renglones: ["Dos piezas", "que salen juntas"], tramo: [28, 33.95] },
  { renglones: ["Pregunta: ¿es una", "sola mano de obra?"], tramo: [34, 39.95] },
  { renglones: ["¿Dice “Varios”?", "Pregunta qué es"], tramo: [40, 45.95] },
  { renglones: ["Pide todo", "por escrito"], tramo: [46, 99] },
];

/** Cuándo empieza a entrar cada escena. La hoja con sus bloques dura seis títulos. */
export const ESCENAS = {
  hoja: 0,
  juntas: 27.65,
  cobros: 33.65,
  varios: 39.65,
  escrito: 45.65,
} as const;

/** Segundos donde el video guarda un cuadro completo: al cambiar de escena o de bloque. */
export const COMPLETOS = [
  6.6,
  ...Object.values(ESCENAS)
    .slice(1)
    .map((desde) => desde + SALE),
];

/** Qué tanto ha entrado algo que aparece en `desde`. */
export const entra = (s: number, desde: number, dura = 0.5) => avance(s, [desde, desde + dura]);

// ---- La hoja y sus cinco bloques ----

/** La hoja de un solo precio deja su lugar a la hoja completa, y luego se separan los bloques. */
export const unPrecio = (s: number) => 1 - avance(s, [5.75, 6.15]);
export const hojaCompleta = (s: number) => avance(s, [5.9, 6.4]);
/** Los renglones de abajo llegan cuando ya se fue el total, que estaba en su lugar. */
export const renglones = (s: number) => avance(s, [6.1, 6.5]);
export const separados = (s: number) => avance(s, [6.3, 7.1]);

/** A qué hora empieza a abrirse cada bloque; tarda un segundo. */
const ABREN = [-9, 9.7, 14.7, 18.7, 22.7] as const;
/** Qué tan abierto está cada bloque: entre todos siempre suman uno. */
export const abierto = (s: number, i: number) =>
  avance(s, [ABREN[i], ABREN[i] + 1]) -
  (i + 1 < ABREN.length ? avance(s, [ABREN[i + 1], ABREN[i + 1] + 1]) : 0);
/** Lo que mide un bloque cerrado y abierto, y el espacio entre bloques. */
export const ALTO = { cerrado: 0.54, abierto: 3.6, hueco: 0.13 } as const;
/** Parte del segundo que tarda en abrirse un bloque hasta medir `fin`: avance() al revés. */
const cuandoMide = (fin: number) =>
  Math.acos(1 - (2 * (fin - ALTO.cerrado)) / (ALTO.abierto - ALTO.cerrado)) / Math.PI;
const APARECE = 0.3;
/**
 * Qué tanto se ve algo que lleva encima el bloque i y que termina en `fin`. Llega en cuanto el
 * bloque ya mide eso y se va justo antes de que deje de medirlo: así la hoja nunca queda vacía
 * y nada se sale de su bloque.
 */
export const seVe = (s: number, i: number, fin: number) => {
  const mide = cuandoMide(fin);
  const llega =
    i === 0 ? avance(s, [5.9, 6.5]) : avance(s, [ABREN[i] + mide, ABREN[i] + mide + APARECE]);
  if (i + 1 >= ABREN.length) return llega;
  const seVa = ABREN[i + 1] + 1 - mide;
  return llega * (1 - avance(s, [seVa - APARECE, seVa]));
};

// ---- Dos piezas que salen juntas ----

/** El amortiguador sale de su lugar con todo y su base, como una sola pieza. */
export const salida = (s: number) => avance(s, [29, 31.2]);
export const ETIQUETAS_JUNTAS = [31, 31.5] as const;

// ---- Dos cobros que se vuelven uno ----

/** El primer cobro se levanta un poco, el segundo se mete debajo, y queda uno solo. */
export const levantado = (s: number) =>
  pasos(s, 0, [
    [36, 36.5, 1],
    [37.9, 38.4, 0],
  ]);
export const encimado = (s: number) => avance(s, [36.4, 37.9]);
export const unoSolo = (s: number) => avance(s, [38.2, 38.9]);

// ---- Lupa sobre "Varios" ----

export const lupa = (s: number) => avance(s, [40.9, 42.5]);
export const aumento = (s: number) => avance(s, [42.4, 43]);

// ---- Todo por escrito ----

export const RENGLONES = [46.9, 47.15, 47.4, 47.65, 47.9, 48.15] as const;
export const MENSAJE = 49; // la hoja completa llega al celular
