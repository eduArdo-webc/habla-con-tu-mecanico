import { Easing, interpolate } from "remotion";
import { mezclarVistas, VISTA_FRENO, type Vista } from "./camara.ts";
import { BALATA, BASE, BURIL, DISCO } from "./frenos/medidas.ts";

/**
 * Guion del video: qué pasa en cada segundo. Todo se calcula a partir del tiempo, sin memoria
 * de cuadros anteriores, para poder dibujar los cuadros en cualquier orden.
 */
export const FPS = 30;
export const DURACION = 52;

type Tramo = readonly [desde: number, hasta: number];

/** Avance de 0 a 1 dentro de un tramo, con arranque y final suaves. */
export const avance = (s: number, tramo: Tramo, easing = Easing.inOut(Easing.sin)) =>
  interpolate(s, tramo, [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// ---- Textos ----

export type Texto = { renglones: string[]; tramo: Tramo };

export const TITULOS: Texto[] = [
  { renglones: ["Así frena tu carro"], tramo: [-1, 4.05] },
  { renglones: ["Detrás de la llanta", "están los frenos"], tramo: [4.1, 13.05] },
  { renglones: ["Pisas el pedal"], tramo: [13.1, 16.8] },
  { renglones: ["Las balatas", "aprietan el disco"], tramo: [16.85, 21.4] },
  { renglones: ["Con el uso, la balata", "se adelgaza"], tramo: [22.3, 29.7] },
  { renglones: ["Rectificar", "empareja el disco", "y le quita metal"], tramo: [30.05, 34] },
  { renglones: ["Liso y sin vibración:"], tramo: [34.2, 38] },
  { renglones: ["Con surcos", "y buen grosor:"], tramo: [38.2, 43] },
  { renglones: ["Muy delgado:"], tramo: [43.2, 47] },
  { renglones: ["Pide que te muestren", "balatas y discos"], tramo: [47.2, 99] },
];

export const ETIQUETAS = {
  freno: [12, 21.2],
  pedal: [13.5, 21.2],
  pastas: [27.1, 29.6],
} as const;

/** Cambio de una toma a la siguiente: cuándo se va la de antes y cuándo entra la nueva. */
type Cambio = { sale: Tramo; entra: Tramo };

/** Cuando cambia el encuadre, una toma empieza a irse antes de que se note la otra. */
const relevo = (desde: number): Cambio => ({
  sale: [desde, desde + 0.75],
  entra: [desde + 0.15, desde + 0.9],
});
/** Cuando el disco se queda en su lugar, se funden al mismo tiempo. */
const parejo = (desde: number): Cambio => ({
  sale: [desde, desde + 0.7],
  entra: [desde, desde + 0.7],
});

export const TOMAS = {
  pastas: relevo(26.45),
  rectificado: relevo(29.35),
  liso: relevo(33.8),
  surcos: parejo(37.85),
  delgado: relevo(42.75),
  final: relevo(46.8),
} as const;

/** Qué parte de cada cuadro le toca a una toma, según el cambio que la trae y el que se la lleva. */
export const parteDeToma = (s: number, llegada: Cambio | null, salida?: Cambio) => ({
  desde: salida ? avance(s, salida.sale) : 0,
  hasta: llegada ? avance(s, llegada.entra) : 1,
});

// ---- Giro ----

/** Velocidad en grados por segundo a lo largo del tiempo; entre un punto y otro cambia suave. */
type Velocidades = readonly (readonly [segundo: number, grados: number])[];

/** Lo que ha girado hasta el segundo `s`, en radianes: la suma exacta de esas velocidades. */
export const recorrido = (velocidades: Velocidades, s: number) => {
  let grados = 0;
  velocidades.slice(1).forEach(([hasta, final], i) => {
    const [desde, inicial] = velocidades[i];
    const u = Math.min(Math.max((s - desde) / (hasta - desde), 0), 1);
    grados += (hasta - desde) * (inicial * u + (final - inicial) * (u ** 3 - u ** 4 / 2));
  });
  return (grados * Math.PI) / 180;
};

/** Pisotones suaves con los que se va gastando la balata. */
const PISOTONES = [22.8, 23.97, 25.14];

/** Llanta y disco. A 30 cuadros nunca pasa de 3° por cuadro, para que no parezca girar al revés. */
export const GIRO_FRENO: Velocidades = [
  [0, 62],
  [3.8, 62],
  [5.7, 0],
  [13.2, 0],
  [14.5, 88],
  [16.35, 88],
  [20, 0],
  [22.25, 0],
  [23, 52],
  // Con cada pisotón se frena un poco, y al soltar recupera su velocidad
  ...PISOTONES.flatMap((t) => [
    [t + 0.2, 52] as const,
    [t + 0.85, 18] as const,
    [t + 1.37, 52] as const,
  ]).slice(1),
  [27.3, 52],
];

export const GIRO_RECTIFICADO: Velocidades = [
  [29, 80],
  [33.2, 80],
  [35, 0],
];

// ---- Tomas 1 a 4: llanta y freno ----

export const LLANTA_SALE: Tramo = [6.95, 8.9];
const LLANTA_SE_VA: Tramo = [8.1, 8.95];
const ACERCAMIENTO: Tramo = [8.6, 10.9];
const CORTE: Tramo = [11, 12.1];
const DESGASTE: Tramo = [20.9, 22.7];

export const VISTA_LLANTA: Vista = {
  objetivo: [0.4, 0, 0],
  azimut: 38,
  elevacion: 20,
  distancia: 18.5,
  zoom: 0.82,
  dx: 0,
  dy: -62,
};

const VISTA_DESGASTE: Vista = {
  objetivo: [0, 0, 0.35],
  azimut: 62,
  elevacion: 30,
  distancia: 11,
  zoom: 1.28,
  dx: -30,
  dy: -140,
};

export const PASTA_GASTADA = 0.03;

const frenada = (s: number) => {
  if (s < 22.5) {
    const suelta = 1 - avance(s, [21.3, 22.1]);
    return {
      pedal: avance(s, [15.4, 16.8]) * suelta,
      interior: avance(s, [15.55, 16.25]) * suelta,
      exterior: avance(s, [16.25, 16.8]) * suelta,
    };
  }
  const inicio = PISOTONES.findLast((t) => t <= s) ?? PISOTONES[0];
  const suelta = 1 - avance(s, [inicio + 0.85, inicio + 1.2]);
  return {
    pedal: avance(s, [inicio, inicio + 0.4]) * suelta,
    interior: avance(s, [inicio, inicio + 0.2]) * suelta,
    exterior: avance(s, [inicio + 0.2, inicio + 0.4]) * suelta,
  };
};

export const estadoFreno = (s: number) => {
  const cerca = avance(s, ACERCAMIENTO);
  // La pasta solo se gasta mientras está apretada contra el disco
  const desgaste = PISOTONES.map((t) => avance(s, [t + 0.45, t + 0.8]));
  const gastado = desgaste.reduce((suma, d) => suma + d, 0) / PISOTONES.length;
  const entre = (a: number, b: number) => a + (b - a) * cerca;
  return {
    ...frenada(s),
    giro: recorrido(GIRO_FRENO, s),
    pasta: BALATA.pasta + (PASTA_GASTADA - BALATA.pasta) * gastado,
    tuercas: [0, 3, 1, 4, 2].map((turno) => avance(s, [5.7 + turno * 0.14, 6.7 + turno * 0.14])),
    salida: 3.4 * avance(s, LLANTA_SALE),
    llanta: 1 - avance(s, LLANTA_SE_VA),
    corte: avance(s, CORTE, Easing.linear),
    conPedal: avance(s, [12.8, 13.5]) - avance(s, [21.2, 21.9]),
    // La maqueta baja hasta su base cuando ya no estorba la llanta
    base: {
      arriba: entre(BASE.abajo, BASE.arriba),
      centro: [entre(-0.1, -0.16), entre(0, 0.2)] as [number, number],
      medida: [entre(3.4, 1.9), entre(4.6, 2.5)] as [number, number],
    },
    vista: mezclarVistas(
      mezclarVistas(VISTA_LLANTA, VISTA_FRENO, cerca),
      VISTA_DESGASTE,
      avance(s, DESGASTE)
    ),
    sombra: {
      centro: [entre(0.8, 0.35), entre(-1.2, -0.7), entre(0, 0.1)] as [number, number, number],
      radio: entre(6, 3.2),
    },
  };
};

// ---- Toma 5: rectificado ----

/** Queda del mismo grosor que el disco liso de la toma que sigue. */
export const RECTIFICADO = { antes: 0.34, despues: 0.25, surcos: 5 } as const;

/** La herramienta entra abierta hasta la campana, se cierra y corta de adentro hacia la orilla. */
export const estadoRectificado = (s: number) => {
  const [lejos, adentro, orilla] = [2.5, 0.92, DISCO.radio + 0.03];
  const entrando = (adentro - lejos) * avance(s, [30.1, 31.15]);
  const cortando = (orilla - adentro) * avance(s, [31.55, 33]);
  const saliendo = (lejos - orilla) * avance(s, [33, 33.75]);
  const apertura = 0.12 * (1 - avance(s, [31.15, 31.5]));
  return {
    giro: recorrido(GIRO_RECTIFICADO, s),
    /** Distancia del eje a la orilla de los buriles que va cortando. */
    buril: lejos + entrando + cortando + saliendo,
    apertura,
    rectificado: {
      desde: adentro - BURIL.ancho,
      // Lo más lejos del eje que ha tocado el buril, que es plano
      hasta: Math.hypot(adentro + cortando, BURIL.medioAlto),
      grosor: Math.min(RECTIFICADO.antes, RECTIFICADO.despues + 2 * apertura),
    },
  };
};

// ---- Tomas 6 y 7: los tres discos ----

export const GROSOR = { bueno: 0.25, delgado: 0.14 } as const;

/** Cada disco llega girando un poco y se queda quieto. */
export const acomodo = (s: number, desde: number) =>
  -0.9 * (1 - avance(s, [desde, desde + 1.5], Easing.out(Easing.cubic)));

export const VEREDICTOS = { liso: 34.9, surcos: 39.1, delgado: 44 } as const;
export const SELLOS = [47.8, 48.1, 48.4] as const;

/** Segundos en los que el video comprimido lleva un cuadro completo (ver scripts/comprimir.mjs). */
export const COMPLETOS = [6.9, 13.1, 21.9, ...Object.values(TOMAS).map(({ entra }) => entra[0])];
