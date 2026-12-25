import { Easing } from "remotion";
import { mezclarVistas, type Vista } from "../camara.ts";
import type { Punto } from "../carro/piezas.ts";
import { avance } from "../guion.ts";
import { recorrer, SALE, type Letrero, type Parada } from "../objetos/tiempo.ts";

/** Guion del video "Servicio y afinación": qué pasa en cada segundo. Todo sale del tiempo. */
export const DURACION = 50;

export const TITULOS: Letrero[] = [
  { renglones: ["Un servicio cambia", "lo que se gasta"], tramo: [-1, 4.95] },
  { renglones: ["Sale", "el aceite viejo"], tramo: [5, 10.95] },
  { renglones: ["Filtro de aceite", "nuevo"], tramo: [11, 15.95] },
  { renglones: ["Entra", "aceite nuevo"], tramo: [16, 19.95] },
  { renglones: ["Eso es un", "servicio menor"], tramo: [20, 23.95] },
  { renglones: ["El mayor suma", "filtro de aire"], tramo: [24, 27.95] },
  { renglones: ["También el filtro", "de cabina"], tramo: [28, 31.95] },
  { renglones: ["Y bujías, si lo dice", "tu manual"], tramo: [32, 36.95] },
  { renglones: ["¿Aditivos? El buen", "aceite ya los trae"], tramo: [37, 42.95] },
  { renglones: ["Pide solo lo que", "marca tu manual"], tramo: [43, 99] },
];

/** A qué segundo empieza el cambio a cada toma. */
export const TOMAS = {
  motor: 0,
  menor: 19.65,
  aire: 23.65,
  cabina: 27.65,
  bujia: 31.65,
  aditivos: 36.65,
  manual: 42.65,
} as const;

/** Segundos en los que el video comprimido lleva un cuadro completo. */
export const COMPLETOS = [
  5,
  11,
  16,
  ...Object.values(TOMAS)
    .slice(1)
    .map((desde) => desde + SALE),
];

type Tramo = readonly [desde: number, hasta: number];
const camino = (s: number, primera: Vista, paradas: readonly Parada<Vista>[]) =>
  recorrer(s, primera, paradas, mezclarVistas);
const VUELTA = 2 * Math.PI;

// ---- Toma 1: el motor, segundos 0 a 20 ----

/** Altura de la cubierta de la base, medida desde el centro del cigüeñal. */
export const PISO = -3.3;

const VISTA_INICIO: Vista = {
  objetivo: [0.4, 0.6, -0.9],
  azimut: 34,
  elevacion: 17,
  distancia: 34,
  zoom: 0.98,
  dx: 0,
  dy: -92,
};
const VISTAS_MOTOR: Parada<Vista>[] = [
  [0, 4.8, { ...VISTA_INICIO, azimut: 38 }],
  [
    4.7,
    6.4,
    {
      objetivo: [1.4, -1.5, -0.8],
      azimut: 35,
      elevacion: 16,
      distancia: 34,
      zoom: 1.8,
      dx: 0,
      dy: -190,
    },
  ],
  [
    10.8,
    12.2,
    {
      objetivo: [1.7, -0.6, -0.2],
      azimut: 44,
      elevacion: 19,
      distancia: 34,
      zoom: 1.4,
      dx: 0,
      dy: -150,
    },
  ],
  [
    15.1,
    16.4,
    {
      objetivo: [0.2, 1.8, -1.2],
      azimut: 36,
      elevacion: 15,
      distancia: 34,
      zoom: 0.93,
      dx: 0,
      dy: -130,
    },
  ],
];

/** El aceite viejo sale rápido al principio y se va acabando, como en un taller. */
export const VACIADO: Tramo = [6.75, 10.1];
export const LLENADO: Tramo = [17, 18.25];
/** Gotas del final: a qué segundo se suelta cada una. */
export const GOTAS = [10.32, 10.62] as const;

/** Tornillo que sale girando y luego se hace a un lado. Los dos van de 0 a 1. */
const saleTapon = (s: number, gira: Tramo, aparta: Tramo, vuelve: Tramo, cierra: Tramo) => ({
  gira: avance(s, gira) - avance(s, cierra),
  aparta: avance(s, aparta) - avance(s, vuelve),
});

export const estadoMotor = (s: number) => {
  const salio = Math.min(1, Math.max(0, (s - VACIADO[0]) / (VACIADO[1] - VACIADO[0])));
  const enCharola = Math.min(1, Math.max(0, (s - VACIADO[0] - 0.35) / (VACIADO[1] - VACIADO[0])));
  return {
    vista: camino(s, VISTA_INICIO, VISTAS_MOTOR),
    taponVaciado: saleTapon(s, [5.5, 6.4], [6.3, 6.8], [10.75, 11.2], [11.1, 11.9]),
    /** Aceite en el cárter, de 0 a 1, y cuál es. */
    nivel: s < 14 ? (1 - salio) ** 2 : avance(s, [LLENADO[0] + 0.45, LLENADO[1] + 0.5]),
    nuevo: s > 14,
    /** Qué tan fuerte va saliendo el aceite viejo. */
    fuerza: 1 - salio,
    charola: 1 - (1 - enCharola) ** 2,
    filtroViejo: {
      gira: avance(s, [11.7, 12.7]),
      baja: avance(s, [12.55, 13.4]),
    },
    filtroNuevo: {
      seVe: avance(s, [12.9, 13.4]),
      llega: avance(s, [13.1, 13.9]),
      gira: avance(s, [13.8, 15.2], Easing.inOut(Easing.quad)),
    },
    taponAceite: saleTapon(s, [15.3, 15.8], [15.7, 16.2], [18.9, 19.35], [19.25, 19.75]),
    garrafa: {
      seVe: avance(s, [16.2, 16.6]) - avance(s, [19, 19.5]),
      vierte: avance(s, [16.2, 17.1]) - avance(s, [18.3, 19.3]),
    },
  };
};

// Pocas vueltas: a 30 cuadros, más rápido parecería que giran al revés
export const VUELTAS_FILTRO = 0.6 * VUELTA;
export const VUELTAS_TAPON = VUELTA;
export const VUELTAS_BUJIA = 1.5 * VUELTA;

/** Nombres de lo que se gasta, en los primeros segundos. */
export const ETIQUETAS = {
  bujias: [1, 4.6],
  aceite: [1.7, 4.6],
  filtro: [2.4, 4.6],
  viejo: [13.3, 15.5],
  nuevo: [13.9, 15.5],
} as const satisfies Record<string, Tramo>;

// ---- Toma 2: aceite y filtro juntos ----

export const estadoMenor = (s: number) => ({
  junta: avance(s, [20.3, 21.9]),
  vista: camino(
    s,
    {
      objetivo: [0, 1.3, 0],
      azimut: 58,
      elevacion: 18,
      distancia: 30,
      zoom: 1.62,
      dx: 0,
      dy: -96,
    },
    [
      [
        19.8,
        24.6,
        {
          objetivo: [0, 1.3, 0],
          azimut: 66,
          elevacion: 18,
          distancia: 30,
          zoom: 1.62,
          dx: 0,
          dy: -96,
        },
      ],
    ]
  ),
});

// ---- Toma 3: filtro de aire ----

const VISTA_AIRE: Vista = {
  objetivo: [-1.2, 3.3, -4.9],
  azimut: 22,
  elevacion: 40,
  distancia: 34,
  zoom: 2.15,
  dx: 0,
  dy: -190,
};
export const estadoAire = (s: number) => ({
  abre: avance(s, [24, 24.8]) - avance(s, [27.1, 27.8]),
  sucio: { sube: avance(s, [24.6, 25.2]), aparta: avance(s, [25.05, 27.2]) },
  limpio: {
    seVe: avance(s, [25.3, 25.75]),
    llega: avance(s, [25.5, 26.2]),
    baja: avance(s, [26.3, 27.05]),
  },
  vista: camino(s, VISTA_AIRE, [[23.6, 28.8, { ...VISTA_AIRE, azimut: 27 }]]),
});

// ---- Toma 4: filtro de cabina, en el carro ----

const VISTA_CABINA: Vista = {
  objetivo: [5.4, 10.2, 0],
  azimut: 124,
  elevacion: 36,
  distancia: 90,
  zoom: 2.35,
  dx: 0,
  dy: -110,
};
export const estadoCabina = (s: number) => ({
  aire: {
    cuanto: avance(s, [28.6, 29.2]) - avance(s, [31.9, 32.6]),
    va: 3.2 * s,
  },
  vista: camino(s, VISTA_CABINA, [[27.6, 32.8, { ...VISTA_CABINA, azimut: 118 }]]),
});

// ---- Toma 5: una bujía sale del motor ----

const VISTA_BUJIA: Vista = {
  objetivo: [0, 4.1, -0.9],
  azimut: 28,
  elevacion: 14,
  distancia: 34,
  zoom: 2,
  dx: 0,
  dy: -150,
};
export const estadoBujia = (s: number) => ({
  gira: avance(s, [32.9, 34.1]),
  sube: avance(s, [33.9, 35.2]),
  vista: camino(s, VISTA_BUJIA, [[31.6, 37.8, { ...VISTA_BUJIA, azimut: 34 }]]),
});

// ---- Toma 6: los aditivos se hacen a un lado ----

const VISTA_ADITIVOS: Vista = {
  objetivo: [0, 1.35, 0],
  azimut: 62,
  elevacion: 17,
  distancia: 30,
  zoom: 1.44,
  dx: 0,
  dy: -96,
};
export const estadoAditivos = (s: number) => ({
  /** Uno por uno, el de la orilla primero. */
  aparta: [0, 1, 2].map((i) => avance(s, [38.7 + i * 0.35, 40.2 + i * 0.35])),
  adelanta: avance(s, [39.6, 41]),
  vista: camino(s, VISTA_ADITIVOS, [[36.6, 43.8, { ...VISTA_ADITIVOS, azimut: 68 }]]),
});

// ---- Toma 7: el manual ----

const VISTA_MANUAL: Vista = {
  objetivo: [1.35, 0, 0],
  azimut: 80,
  elevacion: 50,
  distancia: 30,
  zoom: 1.3,
  dx: 0,
  dy: -140,
};
/** Palomitas de la tabla, en el orden en que se marcan: [renglón, columna]. */
export const PALOMITAS = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 1],
  [2, 2],
  [3, 1],
  [3, 2],
  [4, 2],
] as const;
export const estadoManual = (s: number) => ({
  abre: avance(s, [43.5, 45]),
  palomitas: PALOMITAS.map((_, i) => avance(s, [45.2 + i * 0.2, 45.5 + i * 0.2])),
  vista: camino(s, VISTA_MANUAL, [
    [43.4, 45.3, { ...VISTA_MANUAL, objetivo: [0, 0, 0], azimut: 82, zoom: 1.24 }],
    [45.3, 50, { ...VISTA_MANUAL, objetivo: [0, 0, 0], azimut: 84, zoom: 1.38, dy: -105 }],
  ]),
});

// ---- Lugares ----

export const LUGAR_CHAROLA: Punto = [2.5, PISO, -0.85];
