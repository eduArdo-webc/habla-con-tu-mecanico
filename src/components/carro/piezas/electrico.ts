import {
  anillo,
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
import {
  ARRANQUE,
  caminoPor,
  delMotor,
  ESCONDIDA,
  formaFicha,
  GIRO_INICIAL,
  hacia,
  lugaresFichas,
  PASO_MOTOR,
} from "./enfriamiento";
import { conEspejo, tornear, unir } from "./formas";
import { LUGAR_MOTOR } from "./medidas";
import { lugarPolea } from "./movimiento";
import type { LugarEnCarro, ParteDe } from "./partes";
import { lista } from "./pinceles";
import * as v from "./vecinos";

// Sistema eléctrico: batería, alternador, marcha, cables y faros. Coordenadas del carro.

// ---- Batería ----

const BATERIA = { x: [12.75, 15.45], y: [6.15, 7.7], z: [-4.6, -2.55] } as const;
const TECHO = BATERIA.y[1] + 0.2; // la cara de arriba de la tapa
const BORNES = { mas: [14.75, -3.2], menos: [13.35, -3.2] } as const;
const partesCaja = () => {
  const { x, y, z } = BATERIA;
  return [
    caja(x, y, z, 0.1),
    // Costillas del costado
    ...Array.from({ length: 6 }, (_, i) =>
      caja(
        [x[0] + 0.32 + i * 0.36, x[0] + 0.5 + i * 0.36],
        [y[0] + 0.2, y[1] - 0.3],
        [z[1] - 0.05, z[1] + 0.05],
        0.03
      )
    ),
  ];
};
/** Charola y pata con las que se apoya en la caja de velocidades. */
const partesCharola = () => {
  const { x, y, z } = BATERIA;
  return [
    caja([x[0] + 0.1, x[1] + 0.12], [y[0] - 0.16, y[0] - 0.02], [z[0] - 0.02, z[1] + 0.1], 0.05),
    caja([13.95, 14.75], [5.1, y[0] - 0.05], [-4.25, -3.35], 0.08),
  ];
};
const partesTapa = () => {
  const { x, y, z } = BATERIA;
  return [
    caja([x[0] - 0.05, x[1] + 0.05], [y[1] - 0.05, TECHO], [z[0] - 0.05, z[1] + 0.05], 0.08),
    // Agarraderas de los lados
    ...[z[0] - 0.1, z[1] + 0.1].map((en) =>
      caja([13.6, 14.6], [y[1] - 0.2, y[1] - 0.05], [en - 0.08, en + 0.08], 0.05)
    ),
  ];
};
const partesBornes = () =>
  [BORNES.mas, BORNES.menos].map((en) => cilY(0.17, [TECHO - 0.05, TECHO + 0.24], en, 0.04));
/** Signos de más y de menos, en relieve. */
const partesSignos = () => {
  const [de, a, z] = [TECHO - 0.03, TECHO + 0.05, -3.95];
  const [mas, menos] = [BORNES.mas[0], BORNES.menos[0]];
  return [
    caja([mas - 0.34, mas + 0.34], [de, a], [z - 0.09, z + 0.09], 0.03),
    caja([mas - 0.09, mas + 0.09], [de, a], [z - 0.34, z + 0.34], 0.03),
    caja([menos - 0.34, menos + 0.34], [de, a], [z - 0.09, z + 0.09], 0.03),
  ];
};
/**
 * Nivel de carga: una barra redonda en la orilla de enfrente de la tapa, para que se vea de frente
 * y desde arriba. Se acorta hacia el lado del pasajero.
 */
const NIVEL = { en: [15.53, 7.78, -2.71] as Punto, largo: 1.73, radio: 0.17 } as const;
const partesCanal = () => {
  const { en, largo, radio } = NIVEL;
  const [x, y, z] = en;
  return [
    // Fondo oscuro que queda a la vista cuando la barra se acorta
    cilZ(radio * 0.62, [z - largo - 0.02, z + 0.02], [x, y], 0.02),
    ...[z - largo - 0.13, z + 0.03].map((de) => cilZ(radio + 0.05, [de, de + 0.1], [x, y], 0.03)),
  ];
};
const bateria = lista(() => [
  ["cuerpo", partesCaja()],
  ["tapa", partesTapa()],
  ["oscuro", partesCharola()],
  ["detalle", partesBornes(), partesSignos()],
  ["hule", partesCanal()],
]);
/** Con su extremo fijo en el origen, para acortarla con la escala en Z. */
const nivel = lista(() => [["detalle", [cilZ(NIVEL.radio, [-NIVEL.largo, 0], [0, 0], 0.03)]]]);

// ---- Marcha: el motorcito que hace girar al motor para que prenda. En ejes del motor ----

const MARCHA = { cuerpo: [2.12, 0.3], solenoide: [2.0, 1.04] } as const;
const partesMarcha = () => [
  cilZ(0.5, [-2.3, -0.85], MARCHA.cuerpo, 0.08),
  cilZ(0.27, [-2.3, -1.25], MARCHA.solenoide, 0.05),
];
const partesNariz = () => [
  // Placa con la que se atornilla a la campana y la nariz donde va su engrane
  caja([1.55, 2.4], [-0.25, 0.95], [-2.575, -2.4], 0.06),
  cilZ(0.4, [-2.45, -2.2], MARCHA.cuerpo, 0.03),
  cilZ(0.22, [-2.72, -2.5], [1.88, 0.28], 0.03),
];
const partesTapasMarcha = () => {
  const [x, y] = MARCHA.cuerpo;
  return [
    cilZ(0.525, [-1.12, -1.0], MARCHA.cuerpo, 0.02),
    cilZ(0.525, [-2.1, -1.98], MARCHA.cuerpo, 0.02),
    // Tapa de atrás y el puente que la une con el solenoide
    cilZ(0.2, [-0.87, -0.76], MARCHA.cuerpo, 0.03),
    caja([1.95, 2.13], [0.72, 0.85], [-2.1, -1.4], 0.03),
    ...[0.25, 1.25].map((t) =>
      haciaZ(tornillo(0.07, 0.07)).translate(
        x + 0.35 * Math.cos(t * Math.PI),
        y + 0.35 * Math.sin(t * Math.PI),
        -0.86
      )
    ),
  ];
};
const partesBorneMarcha = () => [cilZ(0.09, [-1.3, -1.02], [2.0, 1.1], 0.02)];
const marcha = lista(() => {
  const poner = (partes: ReturnType<typeof partesMarcha>) =>
    partes.map((g) => g.translate(...LUGAR_MOTOR));
  return [
    ["cuerpo", poner(partesMarcha())],
    ["tapa", poner(partesNariz())],
    ["detalle", poner(partesTapasMarcha())],
    ["oscuro", poner(partesBorneMarcha())],
  ];
});

// ---- Faros ----

const FARO: Punto = [16.35, 7.4, 6.0];
/** El del otro lado es su reflejo. */
const deLosDos = (partes: Parameters<typeof unir>) => [
  conEspejo(unir(...partes).translate(...FARO)),
];
/** Plato que junta la luz y la manda al frente. */
const partesReflector = () =>
  deLosDos([
    tornear([
      [-0.35, 0],
      [-0.35, 0.3, 0.05],
      [0.35, 0.66, 0.03],
      [0.44, 0.66, 0.03],
      [0.44, 0.58],
      [0.36, 0.58],
      [-0.02, 0.36, 0.08],
      [-0.08, 0],
    ]),
  ]);
const partesFoco = () =>
  deLosDos([
    tornear([
      [-0.1, 0],
      [-0.1, 0.13],
      [0.08, 0.15],
      [0.34, 0.27, 0.1],
      [0.52, 0.22, 0.1],
      [0.56, 0],
    ]),
  ]);
const reflectores = lista(() => [["oscuro", partesReflector()]]);
const focos = lista(() => [["detalle", partesFoco()]]);

// ---- Cables ----

const [MX, MZ] = BORNES.mas;
const EN_BORNE = TECHO + 0.2;
/** Poste de donde sale la corriente del alternador, arriba de su cuerpo. */
const BORNE_ALTERNADOR = delMotor([v.POLEAS.alternador.en[0], 3.87, 1.36]);
const [AX, AY, AZ] = BORNE_ALTERNADOR;
/** Del alternador a la batería. */
export const CABLE_ALTERNADOR: Punto[] = [
  BORNE_ALTERNADOR,
  [AX, AY + 0.02, 1.7],
  [AX - 0.04, 8.14, 0.9],
  [15.36, 8.32, -0.4],
  [15.16, 8.34, -1.7],
  [14.86, 8.2, -2.6],
  [MX, EN_BORNE, MZ],
];
/** De la batería a cada faro; el del pasajero cruza por el frente, arriba del radiador. */
export const CABLES_FAROS: Punto[][] = [
  [
    [MX, EN_BORNE, MZ],
    [14.98, 8.16, -3.35],
    [15.02, 8.22, -3.9],
    [14.98, 8.25, -4.7],
    [14.94, 8.25, -5.4],
    [15.03, 8.25, -5.85],
    [15.3, 8.22, -6.0],
    [15.52, 7.9, -6.0],
    [15.66, 7.52, -6.0],
    [FARO[0] - 0.33, FARO[1], -FARO[2]],
  ],
  [
    [MX, EN_BORNE, MZ],
    [15.02, 8.18, -3.17],
    [15.4, 8.33, -3.12],
    [16.2, 8.2, -2.85],
    [17.0, 7.98, -2.3],
    [17.45, 7.9, -1.3],
    [17.52, 7.88, 0.6],
    [17.5, 7.88, 3.0],
    [17.3, 7.9, 4.2],
    [16.7, 7.9, 4.82],
    [15.95, 7.85, 5.05],
    [15.5, 7.72, 5.35],
    [15.42, 7.55, 5.8],
    [15.65, 7.44, 6.0],
    [FARO[0] - 0.33, FARO[1], FARO[2]],
  ],
];
/** De la batería a la marcha. Solo trabaja al arrancar: por aquí no caminan fichas. */
const CABLE_MARCHA: Punto[] = [
  [MX, EN_BORNE, MZ],
  [14.62, 8.2, -2.9],
  [14.55, 7.98, -2.28],
  [14.7, 7.2, -2.1],
  [15.0, 6.4, -1.65],
  [15.24, 5.85, -0.8],
  [15.16, 5.6, -0.12],
  [15.05, 5.25, -0.08],
];
/** Tierra: del borne negativo a la caja de velocidades. */
const CABLE_TIERRA: Punto[] = [
  [BORNES.menos[0], EN_BORNE, BORNES.menos[1]],
  [13.35, 8.28, -2.85],
  [13.38, 7.95, -2.24],
  [13.4, 7.1, -2.15],
  [13.42, 6.3, -2.0],
];
const partesCables = () => [
  ...manguera(CABLE_ALTERNADOR, 0.09),
  ...manguera(CABLE_MARCHA, 0.1),
  ...manguera(CABLE_TIERRA, 0.09),
  ...CABLES_FAROS.flatMap((camino) => manguera(camino, 0.07)),
];
/** Zapatas de los bornes de la batería y tornillo del alternador. */
const partesZapatas = () => [
  ...[BORNES.mas, BORNES.menos].map(([x, z]) =>
    haciaY(anillo([0.1, 0.26], [TECHO + 0.06, TECHO + 0.2], 0.03)).translate(x, 0, z)
  ),
  cilY(0.15, [AY - 0.42, AY - 0.12], [AX, AZ], 0.03),
  cilY(0.08, [AY - 0.15, AY + 0.14], [AX, AZ], 0.02),
  cilX(0.12, [13.36, 13.48], [6.3, -2.0], 0.03),
];
const cables = lista(() => [
  ["hule", partesCables()],
  ["oscuro", partesZapatas()],
]);

// ---- Movimiento ----

export type EstadoElectrico = {
  /** Carga de la batería, de 0 a 1. */
  carga: number;
  /** De 0 (detenido) a 1 (a su paso). */
  rapidez: number;
  /** Cuánto ha caminado la energía. */
  avance: number;
  /** Qué tanto se ve la energía que va a los faros, y la que sale del alternador: de 0 a 1. */
  aLosFaros: number;
  delAlternador: number;
  /** Ángulo del cigüeñal, en radianes: con él se mueven la banda y las poleas. */
  giroMotor: number;
};
export const ESTADO_ELECTRICO: EstadoElectrico = {
  carga: 1,
  rapidez: 0,
  avance: 0,
  aLosFaros: 0,
  delAlternador: 0,
  giroMotor: GIRO_INICIAL,
};
const VACIAR = 9; // segundos en acabarse la carga
const LLENAR = 4;
const APARECER = 0.35; // segundos en salir o esconderse las fichas
const PASO_ENERGIA = 2.8; // unidades por segundo
/** Con esta carga los faros todavía alumbran completo; con menos, se van apagando. */
const CARGA_JUSTA = 0.6;

/** Si con el alternador así todavía hay algo que hacer: vaciar la batería o volver a llenarla. */
const trabaja = (carga: number, apagado: boolean) => (apagado ? carga > 0 : carga < 1);

/** `apagado`: la persona apagó el alternador. La banda sigue girando; solo deja de dar energía. */
export const avanzarElectrico = (
  e: EstadoElectrico,
  apagado: boolean,
  dt: number
): EstadoElectrico => {
  const sigue = trabaja(e.carga, apagado);
  const rapidez = hacia(e.rapidez, sigue ? 1 : 0, dt / ARRANQUE);
  const paso = ((e.rapidez + rapidez) / 2) * dt;
  const aparece = dt / APARECER;
  return {
    carga: apagado ? hacia(e.carga, 0, dt / VACIAR) : hacia(e.carga, 1, dt / LLENAR),
    rapidez,
    avance: e.avance + paso * PASO_ENERGIA,
    aLosFaros: hacia(e.aLosFaros, sigue ? 1 : 0, aparece),
    delAlternador: hacia(e.delAlternador, sigue && !apagado ? 1 : 0, aparece),
    giroMotor: e.giroMotor + paso * PASO_MOTOR,
  };
};
export const quietoElectrico = (e: EstadoElectrico, apagado: boolean) =>
  !trabaja(e.carga, apagado) && e.rapidez === 0 && e.aLosFaros === 0 && e.delAlternador === 0;

// ---- Lo que se dibuja ----

type ParteElectrica = ParteDe<EstadoElectrico>;
const fija = (
  nombre: string,
  trozos: ParteElectrica["trozos"],
  en: Punto = [0, 0, 0],
  brillo?: ParteElectrica["brillo"]
): ParteElectrica => {
  const lugares: LugarEnCarro[] = [{ en, giro: 0 }];
  return { nombre, trozos, mueve: false, lugares: () => lugares, ...(brillo && { brillo }) };
};
const SEPARACION = 1.4;
const ficha = lista(() => [["detalle", [formaFicha(0.18, 0.56)]]]);
const POR_CABLE = CABLES_FAROS.map(caminoPor);
const POR_ALTERNADOR = caminoPor(CABLE_ALTERNADOR);

export const PIEZAS_ELECTRICO = {
  bateria: [
    fija("batería", bateria),
    {
      nombre: "nivel de la batería",
      trozos: nivel,
      mueve: true,
      lugares: ({ carga }) => [
        { en: NIVEL.en, giro: 0, escala: [1, 1, Math.max(ESCONDIDA, carga)] },
      ],
    },
  ],
  alternador: [
    fija("alternador", v.alternador, LUGAR_MOTOR),
    {
      nombre: "polea del alternador",
      trozos: v.poleas.alternador,
      mueve: true,
      lugares: ({ giroMotor }) => {
        const { en, giro } = lugarPolea("alternador", giroMotor);
        return [{ en: delMotor(en), giro }];
      },
    },
  ],
  marcha: [fija("marcha", marcha)],
  resto: [
    fija("cables", cables),
    fija("reflectores de los faros", reflectores),
    fija("focos", focos, [0, 0, 0], ({ carga }) => Math.min(1, carga / CARGA_JUSTA)),
    {
      nombre: "energía a los faros",
      trozos: ficha,
      mueve: true,
      lugares: ({ avance, aLosFaros }) =>
        POR_CABLE.flatMap((camino, i) =>
          // Las de un faro salen entre las del otro: así no se enciman en el borne
          lugaresFichas(camino, SEPARACION, avance + (i * SEPARACION) / 2, aLosFaros)
        ),
    },
    {
      nombre: "energía del alternador",
      trozos: ficha,
      mueve: true,
      lugares: ({ avance, delAlternador }) =>
        lugaresFichas(POR_ALTERNADOR, SEPARACION, avance, delAlternador),
    },
  ],
} as const satisfies Record<string, readonly ParteElectrica[]>;
