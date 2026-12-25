import { CapsuleGeometry, CatmullRomCurve3, Vector3 } from "three";
import {
  anillo,
  barraZ,
  caja,
  cilX,
  cilY,
  cilZ,
  haciaY,
  haciaZ,
  manguera,
  tornillo,
  type Punto,
} from "./basicas";
import type { Esquina } from "./formas";
import { LUGAR_MOTOR } from "./medidas";
import { ENTRADA_AGUA } from "./motor";
import type { LugarEnCarro, ParteDe } from "./partes";
import { lista } from "./pinceles";
import { POLEAS } from "./vecinos";

// Enfriamiento: el anticongelante sale frío del radiador por abajo, la bomba lo mete al motor, sale
// caliente por arriba y regresa al radiador, donde lo enfría el ventilador. Coordenadas del carro.

/** Pasa un punto de los ejes del motor a los del carro. */
export const delMotor = ([x, y, z]: Punto): Punto => [
  x + LUGAR_MOTOR[0],
  y + LUGAR_MOTOR[1],
  z + LUGAR_MOTOR[2],
];

// ---- Fichas que caminan por una manguera o por un cable ----

export type Camino = { largo: number; en: (d: number) => { punto: Vector3; hacia: Vector3 } };
/** Recorre los puntos a paso parejo, con la misma curva que dibuja `manguera`. */
export const caminoPor = (puntos: readonly Punto[]): Camino => {
  const curva = new CatmullRomCurve3(
    puntos.map((p) => new Vector3(...p)),
    false,
    "catmullrom",
    0.5
  );
  const largo = curva.getLength();
  return {
    largo,
    en: (d) => {
      const u = Math.min(1, Math.max(0, d / largo));
      return { punto: curva.getPointAt(u), hacia: curva.getTangentAt(u) };
    },
  };
};

/** Cápsula acostada a lo largo de X. */
export const formaFicha = (radio: number, largo: number) =>
  new CapsuleGeometry(radio, largo - 2 * radio, 4, 14).rotateZ(Math.PI / 2);

export const ESCONDIDA = 0.0001;
const PUNTA = 0.5; // al entrar o salir de un tramo, la ficha crece o se encoge
/**
 * Lugares de las fichas que van por un camino, cada `separacion`, cuando ya avanzaron `va`. Una
 * ficha solo puede girar sobre un eje: por eso las mangueras y los cables se doblan casi siempre en
 * un solo plano (acostado, o de costado) y no en los tres a la vez.
 */
export const lugaresFichas = (
  camino: Camino,
  separacion: number,
  va: number,
  tamano: number
): LugarEnCarro[] => {
  const { largo } = camino;
  const cuantas = Math.floor(largo / separacion) + 1;
  const primera = Math.ceil(-va / separacion);
  const lugares: LugarEnCarro[] = [];
  for (let n = primera; n < primera + cuantas; n++) {
    const d = n * separacion + va;
    const { punto, hacia } = camino.en(d);
    const cabe = tamano * Math.min(1, d / PUNTA, (largo - d) / PUNTA);
    const escala = Math.max(ESCONDIDA, cabe);
    const acostada = Math.abs(hacia.y) <= Math.abs(hacia.z);
    // Cada ficha conserva su casilla mientras cruza el camino
    lugares[((n % cuantas) + cuantas) % cuantas] = {
      en: [punto.x, punto.y, punto.z],
      giro: acostada ? Math.atan2(-hacia.z, hacia.x) : Math.atan2(hacia.y, hacia.x),
      eje: acostada ? "y" : "z",
      escala: [escala, escala, escala],
    };
  }
  return lugares;
};

// ---- Radiador ----

export const RADIADOR = { x: [16.75, 17.25], y: [3.1, 7.4], z: 4.4 } as const;
const TUBOS = 13;
const ALETAS = 42;
const partesPanel = () => {
  const { x, y, z } = RADIADOR;
  return [caja([x[0] + 0.1, x[1] - 0.1], [y[0] + 0.1, y[1] - 0.1], [-z + 0.4, z - 0.4], 0.03)];
};
/** Tubos acostados por donde cruza el agua y, entre ellos, las aletas que sueltan el calor. */
const partesAletas = () => {
  const { x, y, z } = RADIADOR;
  const paso = (2 * (z - 0.55)) / (ALETAS - 1);
  return [
    ...Array.from({ length: TUBOS }, (_, i) => {
      const alto = y[0] + 0.27 + i * 0.3;
      return caja([x[0] + 0.03, x[1] - 0.03], [alto, alto + 0.14], [-z + 0.4, z - 0.4], 0.03);
    }),
    ...Array.from({ length: ALETAS }, (_, i) => {
      const en = -z + 0.55 + i * paso;
      return caja(
        [x[0] + 0.06, x[1] - 0.06],
        [y[0] + 0.12, y[1] - 0.12],
        [en - 0.025, en + 0.025],
        0.01
      );
    }),
  ];
};
/** Tanques de las orillas y los marcos de arriba y abajo. */
const partesTanques = () => {
  const { x, y, z } = RADIADOR;
  return [
    ...[1, -1].map((lado) =>
      caja([x[0] - 0.05, x[1] + 0.05], [y[0], y[1]], [lado * z - 0.25, lado * z + 0.25], 0.12)
        // El centro de cada tanque queda un poco adentro
        .translate(0, 0, -lado * 0.25)
    ),
    caja([x[0] - 0.02, x[1] + 0.02], [y[1] - 0.12, y[1] + 0.02], [-z + 0.3, z - 0.3], 0.05),
    caja([x[0] - 0.02, x[1] + 0.02], [y[0] - 0.02, y[0] + 0.12], [-z + 0.3, z - 0.3], 0.05),
  ];
};
/** Tapón de arriba, con sus dos orejas. */
const TAPON = [17, 4.1] as const;
const partesTapon = () => {
  const alto = RADIADOR.y[1];
  return [
    cilY(0.3, [alto + 0.1, alto + 0.28], TAPON, 0.05),
    caja(
      [TAPON[0] - 0.4, TAPON[0] + 0.4],
      [alto + 0.16, alto + 0.25],
      [TAPON[1] - 0.09, TAPON[1] + 0.09],
      0.04
    ),
  ];
};
const radiador = lista(() => [
  ["cuerpo", partesTanques()],
  ["detalle", partesAletas(), [cilY(0.22, [RADIADOR.y[1] - 0.05, RADIADOR.y[1] + 0.12], TAPON)]],
  ["oscuro", partesPanel()],
  ["hule", partesTapon()],
]);

// ---- Ventilador: entre el radiador y el motor ----

export const VENTILADOR = { en: [16.42, 5.2, -1.75] as Punto, radio: 1.6 } as const;
/** Aro, brazos y motorcito que lo sostienen, y las patas con las que se atornilla al radiador. */
const partesAro = () => {
  const { en, radio } = VENTILADOR;
  return [
    anillo([radio - 0.09, radio], [-0.2, 0.2], 0.03),
    cilX(0.34, [0.14, 0.34], [0, 0], 0.05),
    ...[1, 3, 5, 7].flatMap((i) => [
      caja([0.14, 0.22], [-0.09, 0.09], [0.2, radio - 0.04], 0.03).rotateX((i * Math.PI) / 4),
      caja([0.05, 0.38], [-0.13, 0.13], [radio - 0.05, radio + 0.13], 0.03).rotateX(
        (i * Math.PI) / 4
      ),
    ]),
  ].map((g) => g.translate(...en));
};
/** Con su centro en el origen, para que puedan girar. */
const ASPAS = 7;
const partesAspas = () =>
  Array.from({ length: ASPAS }, (_, i) =>
    caja([-0.05, 0.0], [-0.28, 0.28], [0.3, VENTILADOR.radio - 0.16], 0.02)
      .rotateZ(0.35)
      .rotateX((i * 2 * Math.PI) / ASPAS)
  );
const aro = lista(() => [["oscuro", partesAro()]]);
const aspas = lista(() => [
  ["cuerpo", partesAspas()],
  ["tapa", [cilX(0.4, [-0.24, 0.12], [0, 0], 0.06)]],
]);

// ---- Bomba de agua: detrás de su polea, pegada a la cubierta de la banda. En ejes del motor ----

const [BX, BY] = POLEAS.bomba.en;
/** Carcasa donde llega la manguera de abajo: va atornillada a la entrada de agua del motor. */
const [EX, EY, EZ] = ENTRADA_AGUA;
/** Tubo de metal que lleva el agua de la carcasa a la bomba; pasa por detrás de la banda. */
const TUBO_BOMBA: Punto[] = [
  [EX + 0.17, EY, EZ + 0.2],
  [EX + 0.15, EY + 0.04, EZ + 0.6],
  [EX - 0.12, EY + 0.17, EZ + 0.98],
  [1.35, 1.52, 3.05],
  [0.98, 1.7, 3.09],
  [0.6, 1.88, 3.09],
];
/** Caracol: su orilla se va abriendo hasta donde entra el tubo. */
const caracol = (extra: number): Esquina[] => {
  const pasos = 26;
  const boca = -0.55; // ángulo donde se cierra la espiral
  return Array.from({ length: pasos }, (_, i) => {
    const f = i / (pasos - 1);
    const t = boca + f * 2 * Math.PI * 0.93;
    const r = 1.16 - 0.3 * Math.min(1, f * 1.6) + extra;
    return [BX + r * Math.cos(t), BY + r * Math.sin(t)];
  });
};
const partesBomba = () => [
  barraZ(caracol(0), [2.76, 2.94], 0.05),
  // Boca del caracol, donde entra el tubo
  cilZ(0.3, [2.76, 3.36], [0.6, 1.88], 0.08),
  // Carcasa de la entrada
  cilX(0.36, [EX - 0.07, EX + 0.42], [EY, EZ], 0.08),
  caja([EX - 0.05, EX + 0.12], [EY - 0.3, EY + 0.47], [EZ - 0.2, EZ + 0.2], 0.06),
  caja([EX - 0.05, EX + 0.12], [EY - 0.2, EY + 0.2], [EZ - 0.47, EZ], 0.06),
  haciaZ(anillo([0.1, 0.25], [EZ + 0.28, EZ + 0.44], 0.03)).translate(EX + 0.17, EY, 0),
];
const partesTubo = () => manguera(TUBO_BOMBA, 0.17, false);
const partesTornillosBomba = () => [
  ...[0.35, 0.72, 1.12, 1.52].map((v) =>
    haciaZ(tornillo(0.075, 0.07)).translate(
      BX + 0.79 * Math.cos(v * Math.PI),
      BY + 0.79 * Math.sin(v * Math.PI),
      2.92
    )
  ),
  tornillo(0.075, 0.08).translate(EX + 0.11, EY + 0.39, EZ),
  tornillo(0.075, 0.08).translate(EX + 0.11, EY, EZ - 0.39),
];
const bomba = lista(() => [
  ["cuerpo", partesBomba().map((g) => g.translate(...LUGAR_MOTOR))],
  ["tapa", partesTubo().map((g) => g.translate(...LUGAR_MOTOR))],
  ["detalle", partesTornillosBomba().map((g) => g.translate(...LUGAR_MOTOR))],
]);

// ---- Mangueras y sus bocas ----

/** Salida del motor: en la culata, entre la varilla del aceite y el alternador. */
const SALIDA_AGUA = delMotor([2.08, 3.2, 0.585]);
/** Bocas del radiador: entra caliente por arriba y sale frío por abajo, del otro lado. */
const BOCA_CALIENTE: Punto = [16.5, 6.95, -4.14];
const BOCA_FRIA: Punto = [16.5, 3.85, 4.14];
/** La carcasa de la bomba recibe la manguera por abajo. */
const CUELLO_BOMBA = delMotor([EX + 0.24, EY - 0.62, EZ]);
/** De la salida del motor al radiador. */
export const MANGUERA_ARRIBA: Punto[] = [
  SALIDA_AGUA,
  [15.62, 7.38, 1.3],
  [15.95, 7.44, 0.6],
  [16.05, 7.42, -0.9],
  [16.05, 7.3, -2.4],
  [16.08, 7.1, -3.5],
  BOCA_CALIENTE,
];
/** Del radiador a la bomba. */
export const MANGUERA_ABAJO: Punto[] = [
  BOCA_FRIA,
  [16.25, 3.85, 4.06],
  [16.06, 3.85, 3.7],
  [15.98, 3.85, 3.2],
  [15.78, 3.86, 2.78],
  [15.45, 3.96, 2.65],
  [15.26, 4.25, 2.65],
  CUELLO_BOMBA,
];
const RADIO_MANGUERA = 0.27;
const partesMangueras = () => [
  ...manguera(MANGUERA_ARRIBA, RADIO_MANGUERA, false),
  ...manguera(MANGUERA_ABAJO, RADIO_MANGUERA, false),
];
/** Cuello de metal que sale acostado de su pieza: hacia dónde queda ella y cuánto le falta. */
const ACOSTADOS: { en: Punto; hacia: 1 | -1; hasta: number }[] = [
  { en: SALIDA_AGUA, hacia: -1, hasta: 0.52 },
  { en: BOCA_CALIENTE, hacia: 1, hasta: 0.24 },
  { en: BOCA_FRIA, hacia: 1, hasta: 0.24 },
];
const [CX, CY, CZ] = CUELLO_BOMBA;
const partesCuellos = () => [
  ...ACOSTADOS.map(({ en: [x, y, z], hacia, hasta }) => {
    const orillas = [x - hacia * 0.1, x + hacia * hasta];
    return cilX(0.225, [Math.min(...orillas), Math.max(...orillas)], [y, z], 0.03);
  }),
  cilY(0.225, [CY - 0.1, CY + 0.3], [CX, CZ], 0.03),
  // Base de la salida de agua, en la culata
  cilX(0.35, [SALIDA_AGUA[0] - 0.52, SALIDA_AGUA[0] - 0.26], [SALIDA_AGUA[1], SALIDA_AGUA[2]]),
];
/** Abrazaderas que aprietan la manguera contra cada cuello. */
const partesAbrazaderas = () => [
  ...ACOSTADOS.map(({ en: [x, y, z], hacia }) => {
    const en = x - hacia * 0.1;
    return anillo([0.25, 0.315], [en - 0.05, en + 0.05], 0.02).translate(0, y, z);
  }),
  haciaY(anillo([0.25, 0.315], [CY - 0.15, CY - 0.05], 0.02)).translate(CX, 0, CZ),
];
const mangueras = lista(() => [
  ["cuerpo", partesMangueras()],
  ["oscuro", partesCuellos()],
  ["detalle", partesAbrazaderas()],
]);

// ---- Anticongelante ----

const FRIA = caminoPor(MANGUERA_ABAJO);
const A_LA_BOMBA = caminoPor(TUBO_BOMBA.map(delMotor));
const CALIENTE = caminoPor(MANGUERA_ARRIBA);
/** Cruza el radiador por el frente, de un tanque al otro, a tres alturas. */
const CARRILES = [6.45, 5.25, 4.05].map((y) =>
  caminoPor([
    [17.4, y, -3.95],
    [17.4, y, 3.95],
  ])
);
/** Por dónde pasa el agua. Adentro del motor y de los tanques no se ve. */
const TRAMOS: { largo: number; caminos?: readonly Camino[]; tamano: number }[] = [
  { largo: FRIA.largo, caminos: [FRIA], tamano: 1 },
  { largo: 0.4, tamano: 0 }, // carcasa de la entrada
  { largo: A_LA_BOMBA.largo, caminos: [A_LA_BOMBA], tamano: 0.7 },
  { largo: 3.2, tamano: 0 }, // bomba y motor
  { largo: CALIENTE.largo, caminos: [CALIENTE], tamano: 1 },
  { largo: 0.8, tamano: 0 }, // tanque
  { largo: CARRILES[0].largo, caminos: CARRILES, tamano: 0.84 },
  { largo: 0.8, tamano: 0 }, // el otro tanque
];
const CIRCUITO = TRAMOS.reduce((suma, { largo }) => suma + largo, 0);
const FICHAS = Math.round(CIRCUITO / 1.7);
const SEPARACION = CIRCUITO / FICHAS;
/** Las fichas de una parte del circuito, contadas desde donde empieza cada tramo. */
const enTramos = (parte: "mangueras" | "radiador", va: number) => {
  let desde = 0;
  return TRAMOS.flatMap(({ largo, caminos = [], tamano }) => {
    const inicio = desde;
    desde += largo;
    return (caminos === CARRILES) === (parte === "radiador")
      ? caminos.flatMap((camino) => lugaresFichas(camino, SEPARACION, va - inicio, tamano))
      : [];
  });
};
const RADIO_FICHA = 0.34; // apenas más gruesa que la manguera
const fichas = lista(() => [["detalle", [formaFicha(RADIO_FICHA, 0.95)]]]);
// ---- Movimiento ----

export type EstadoEnfriamiento = {
  /** De 0 (detenido) a 1 (a su paso). */
  rapidez: number;
  /** Cuánto ha caminado el anticongelante. */
  avance: number;
  /** Ángulo del cigüeñal, en radianes: con él se mueven la banda y las poleas del motor. */
  giroMotor: number;
  /** Ángulo de las aspas. */
  giroVentilador: number;
};
/** El mismo ángulo en el que descansa el motor en la escena. */
export const GIRO_INICIAL = 0.6;
export const ESTADO_ENFRIAMIENTO: EstadoEnfriamiento = {
  rapidez: 0,
  avance: 0,
  giroMotor: GIRO_INICIAL,
  giroVentilador: 0.2,
};
/** Radianes por segundo del cigüeñal: el mismo paso del motor encendido (0.7 vueltas). */
export const PASO_MOTOR = 0.7 * 2 * Math.PI;
const ASPAS_POR_MOTOR = 1.28;
const PASO_AGUA = 3; // unidades por segundo
export const ARRANQUE = 0.6; // segundos en agarrar su paso, o en detenerse

/** Acerca un valor a su meta, sin pasarse. */
export const hacia = (valor: number, meta: number, paso: number) =>
  valor < meta ? Math.min(meta, valor + paso) : Math.max(meta, valor - paso);

export const avanzarEnfriamiento = (
  e: EstadoEnfriamiento,
  activo: boolean,
  dt: number
): EstadoEnfriamiento => {
  const rapidez = hacia(e.rapidez, activo ? 1 : 0, dt / ARRANQUE);
  // El promedio de antes y después: así avanza igual con cuadros largos o cortos
  const paso = ((e.rapidez + rapidez) / 2) * dt;
  return {
    rapidez,
    avance: e.avance + paso * PASO_AGUA,
    giroMotor: e.giroMotor + paso * PASO_MOTOR,
    giroVentilador: e.giroVentilador + paso * PASO_MOTOR * ASPAS_POR_MOTOR,
  };
};
export const quietoEnfriamiento = (e: EstadoEnfriamiento, activo: boolean) =>
  !activo && e.rapidez === 0;

// ---- Lo que se dibuja ----

type ParteAgua = ParteDe<EstadoEnfriamiento>;
const EN_SU_LUGAR: LugarEnCarro[] = [{ en: [0, 0, 0], giro: 0 }];
const fija = (nombre: string, trozos: ParteAgua["trozos"]): ParteAgua => ({
  nombre,
  trozos,
  mueve: false,
  lugares: () => EN_SU_LUGAR,
});

export const PIEZAS_ENFRIAMIENTO = {
  radiador: [fija("radiador", radiador)],
  ventilador: [
    fija("aro del ventilador", aro),
    {
      nombre: "aspas del ventilador",
      trozos: aspas,
      mueve: true,
      lugares: ({ giroVentilador }) => [{ en: VENTILADOR.en, giro: giroVentilador, eje: "x" }],
    },
  ],
  bomba: [fija("bomba de agua", bomba)],
  mangueras: [fija("mangueras", mangueras)],
  anticongelante: [
    {
      nombre: "anticongelante en las mangueras",
      trozos: fichas,
      mueve: true,
      lugares: ({ avance }) => enTramos("mangueras", avance),
    },
    {
      nombre: "anticongelante en el radiador",
      trozos: fichas,
      mueve: true,
      lugares: ({ avance }) => enTramos("radiador", avance),
    },
  ],
} as const satisfies Record<string, readonly ParteAgua[]>;
