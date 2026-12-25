import type { BufferGeometry } from "three";
import { contorno, extruir, suavizar, tornear } from "../frenos/formas.ts";
import {
  partesCampana,
  partesCuerpo,
  partesDisco,
  partesHule,
  partesMaza,
  partesPasta,
  partesPlaca,
  partesRin,
} from "../frenos/geometrias.ts";
import { BALATA, DISCO, lugares } from "../frenos/medidas.ts";
import { LUGAR_MOTOR, RUEDA } from "./medidas.ts";
import { BORNE_ALTERNADOR, BORNE_ARRANQUE, ENTRADA_AGUA, SALIDA_AGUA } from "./motor.ts";
import {
  anillo,
  barra,
  caja,
  cilX,
  cilY,
  cilZ,
  haciaZ,
  manguera,
  resorte,
  type Punto,
  type Tramo,
} from "./piezas.ts";
import { conEspejo } from "./superficie.ts";

// Lo que va en el carro además del motor. X: frente, Y: arriba (piso en 0), Z: lado del pasajero.

/** Repite una pieza en el otro lado del carro. */
const deLosDos = (partes: BufferGeometry[]) =>
  partes.map((g) => {
    g.deleteAttribute("uv");
    return conEspejo(g);
  });

const { altura: RY, adelante: XA, atras: XT, lado: RZ } = RUEDA;
const enMotor = ([x, y, z]: Punto): Punto => [
  x + LUGAR_MOTOR[0],
  y + LUGAR_MOTOR[1],
  z + LUGAR_MOTOR[2],
];

// ---- Caja: flechas que llevan la fuerza a las llantas de adelante ----

const HASTA_MAZA = RZ - 0.55;
/** Cubrepolvo en forma de fuelle; `z` va de la boca ancha a la angosta. */
const fuelle = ([ancha, angosta]: Tramo) => {
  const pliegues = 4;
  const largo = angosta - ancha;
  const perfil = Array.from({ length: pliegues * 2 + 1 }, (_, i) => {
    const t = i / (pliegues * 2);
    return [ancha + largo * t, 0.4 - 0.17 * t - (i % 2) * 0.07, 0.015] as const;
  });
  return haciaZ(tornear([[ancha, 0], ...perfil, [angosta, 0]], 48)).translate(XA, RY, 0);
};
export const partesFlechas = () => [
  cilZ(0.17, [-2.0, HASTA_MAZA], [XA, RY]),
  cilZ(0.17, [-HASTA_MAZA, -4.0], [XA, RY]),
];
export const partesFuelles = () => [
  fuelle([-1.95, -1.05]),
  fuelle([5.35, 4.45]),
  fuelle([-4.12, -4.72]),
  fuelle([-5.4, -4.8]),
];

// ---- Enfriamiento ----

export const RADIADOR = { x: [16.75, 17.25], y: [3.1, 7.4], z: 4.4 } as const;
export const partesRadiador = () => {
  const { x, y, z } = RADIADOR;
  return [
    caja([x[0] + 0.1, x[1] - 0.1], [y[0] + 0.1, y[1] - 0.1], [-z + 0.4, z - 0.4], 0.04),
    ...Array.from({ length: 13 }, (_, i) =>
      caja(
        [x[0] + 0.03, x[1] - 0.03],
        [y[0] + 0.27 + i * 0.3, y[0] + 0.41 + i * 0.3],
        [-z + 0.4, z - 0.4],
        0.05
      )
    ),
  ];
};
/** Tanques de las orillas y tapón. */
export const partesTanques = () => {
  const { x, y, z } = RADIADOR;
  return [
    caja([x[0] - 0.05, x[1] + 0.05], [y[0], y[1]], [z - 0.5, z], 0.12),
    caja([x[0] - 0.05, x[1] + 0.05], [y[0], y[1]], [-z, -z + 0.5], 0.12),
    caja([x[0] - 0.02, x[1] + 0.02], [y[1] - 0.12, y[1] + 0.02], [-z + 0.3, z - 0.3], 0.05),
    cilY(0.3, [y[1] - 0.1, y[1] + 0.28], [17, 4.1], 0.06),
  ];
};
const VENTILADOR = { x: 16.42, y: 5.2, z: -1.75, radio: 1.6 } as const;
export const partesVentilador = () => {
  const { x, y, z, radio } = VENTILADOR;
  return [
    anillo([radio - 0.09, radio], [-0.2, 0.2], 0.03),
    ...[1, 3, 5, 7].map((i) =>
      caja([0.12, 0.2], [-0.09, 0.09], [0.2, radio - 0.04], 0.03).rotateX((i * Math.PI) / 4)
    ),
    cilX(0.4, [-0.24, 0.12], [0, 0], 0.06),
    ...Array.from({ length: 7 }, (_, i) =>
      caja([-0.05, 0.0], [-0.28, 0.28], [0.3, radio - 0.16], 0.02)
        .rotateZ(0.35)
        .rotateX((i * 2 * Math.PI) / 7)
    ),
  ].map((g) => g.translate(x, y, z));
};
export const CAMINO_CALIENTE: Punto[] = [
  enMotor(SALIDA_AGUA),
  [15.7, 7.62, -0.75],
  [16.2, 7.5, -1.8],
  [16.35, 7.25, -3.3],
  [16.8, 6.95, -4.12],
];
export const CAMINO_FRIO: Punto[] = [
  [16.8, 3.75, 4.12],
  [16.35, 3.75, 4.0],
  [15.85, 4.3, 3.4],
  [15.35, 5.1, 2.8],
  enMotor(ENTRADA_AGUA),
];
export const partesMangueras = () => [
  ...manguera(CAMINO_CALIENTE, 0.27),
  ...manguera(CAMINO_FRIO, 0.27),
];

// ---- Eléctrico ----

export const BATERIA = { x: [12.75, 15.45], y: [6.15, 7.7], z: [-4.75, -2.7] } as const;
export const partesBateria = () => {
  const { x, y, z } = BATERIA;
  return [
    caja(x, y, z, 0.1),
    ...Array.from({ length: 6 }, (_, i) =>
      caja(
        [x[0] + 0.32 + i * 0.36, x[0] + 0.5 + i * 0.36],
        [y[0] + 0.2, y[1] - 0.3],
        [z[1] - 0.05, z[1] + 0.05],
        0.03
      )
    ),
    caja([x[0] - 0.12, x[1] + 0.12], [y[0] - 0.16, y[0] + 0.14], [z[0] - 0.1, z[1] + 0.12], 0.05),
    caja([13.2, 14.6], [5.5, y[0] - 0.05], [-4.2, -3.3], 0.08),
  ];
};
export const partesTapaBateria = () => {
  const { x, y, z } = BATERIA;
  return [
    caja([x[0] - 0.05, x[1] + 0.05], [y[1] - 0.05, y[1] + 0.2], [z[0] - 0.05, z[1] + 0.05], 0.08),
  ];
};
const BORNES = { mas: [14.85, -3.2], menos: [13.35, -3.2] } as const;
export const partesBornes = () => {
  const alto = BATERIA.y[1] + 0.2;
  return [
    cilY(0.17, [alto - 0.05, alto + 0.32], BORNES.mas, 0.04),
    cilY(0.17, [alto - 0.05, alto + 0.32], BORNES.menos, 0.04),
    // Signos de más y menos, en relieve
    caja([14.55, 15.15], [alto - 0.03, alto + 0.05], [-4.17, -4.03], 0.03),
    caja([14.78, 14.92], [alto - 0.03, alto + 0.05], [-4.4, -3.8], 0.03),
    caja([13.05, 13.65], [alto - 0.03, alto + 0.05], [-4.17, -4.03], 0.03),
  ];
};
const [MX, MZ] = BORNES.mas;
export const CABLE_ARRANQUE: Punto[] = [
  [MX, 8.1, MZ],
  [15.55, 8.25, -2.7],
  [15.88, 7.4, -2.45],
  [15.8, 6.0, -1.7],
  [15.5, 5.55, -0.7],
  enMotor(BORNE_ARRANQUE),
];
export const CABLE_ALTERNADOR: Punto[] = [
  enMotor(BORNE_ALTERNADOR),
  [15.45, 7.7, 1.45],
  [15.4, 8.25, 0.5],
  [15.2, 8.6, -1.2],
  [MX, 8.45, -2.6],
  [MX, 8.1, MZ],
];
const FAROS: Punto = [16.35, 7.4, 6.0];
export const partesCables = () => [
  ...manguera(CABLE_ARRANQUE, 0.1),
  ...manguera(CABLE_ALTERNADOR, 0.1),
  ...manguera(
    [
      [MX, 8.1, MZ],
      [15.6, 8.3, -4.4],
      [16.1, 7.9, -5.5],
      [FAROS[0] - 0.3, FAROS[1], -FAROS[2]],
    ],
    0.07
  ),
  ...manguera(
    [
      [16.1, 7.9, -5.4],
      [16.9, 7.75, -4.7],
      [17.45, 7.6, -3.4],
      [17.5, 7.6, 0],
      [17.6, 7.65, 3.0],
      [17.65, 7.7, 4.1],
      [17.1, 7.6, 5.2],
      [FAROS[0] - 0.3, FAROS[1], FAROS[2]],
    ],
    0.07
  ),
];
/** Focos de adelante, detrás de su mica. */
export const partesFocos = () =>
  deLosDos([
    tornear(
      [
        [-0.35, 0],
        [-0.35, 0.3, 0.05],
        [0.35, 0.62, 0.03],
        [0.42, 0.62, 0.03],
        [0.2, 0.3],
        [0, 0.12],
        [0, 0],
      ],
      48
    ).translate(...FAROS),
  ]);
export const partesBombillas = () =>
  deLosDos([cilX(0.16, [0, 0.42], [0, 0], 0.12).translate(...FAROS)]);

// ---- Suspensión y dirección ----

const Z_NUDO = 5.95;
/** Placa en forma de A que sube y baja con la llanta. */
const horquilla = () => {
  const forma = contorno(
    [
      [XA - 0.35, -(Z_NUDO + 0.05), 0.2],
      [XA + 0.35, -(Z_NUDO + 0.05), 0.2],
      [12.85, -3.75, 0.2],
      [12.35, -3.55, 0.2],
      [XA, -4.95, 0.3],
      [9.65, -3.55, 0.2],
      [9.15, -3.75, 0.2],
    ],
    4
  );
  return suavizar(extruir(forma, 2.12, 2.38, 0.05).rotateX(-Math.PI / 2));
};
const disco = (radio: number, y: Tramo, en: Tramo) => cilY(radio, y, en, 0.04);

/** Tubos de los amortiguadores, horquillas y puente de atrás. */
export const partesSuspension = () => [
  ...deLosDos([
    // Adelante
    barra([XA, 3.7, 5.74], [XA, 7.4, 5.56], 0.3),
    disco(0.82, [6.68, 6.8], [XA, 5.58]),
    disco(0.72, [8.95, 9.2], [XA, 5.5]),
    caja([XA - 0.42, XA + 0.42], [2.5, 4.3], [Z_NUDO - 0.32, Z_NUDO - 0.02], 0.12),
    horquilla(),
    cilX(0.26, [9.1, 9.8], [2.25, 3.65], 0.05),
    cilX(0.26, [12.2, 12.9], [2.25, 3.65], 0.05),
    cilY(0.22, [2.3, 2.75], [XA, Z_NUDO - 0.12], 0.05),
    // Atrás
    barra([XT + 3.7, 3.5, 5.0], [XT, RY - 0.1, 5.1], 0.32),
    cilZ(0.42, [4.6, 5.4], [XT + 3.7, 3.5], 0.06),
    cilZ(0.3, [4.9, HASTA_MAZA], [XT, RY], 0.05),
    disco(0.8, [3.62, 3.76], [XT + 1.3, 4.55]),
    caja([XT + 0.9, XT + 1.8], [3.2, 3.66], [4.2, 5.1], 0.1),
    disco(0.72, [6.9, 7.1], [XT + 1.3, 4.55]),
    barra([XT - 0.8, 3.3, 4.85], [XT - 0.55, 6.4, 4.85], 0.27),
    caja([XT - 1, XT + 0.2], [3.05, 3.4], [4.7, 5.1], 0.1),
  ]),
  cilZ(0.3, [-4.9, 4.9], [XT + 2.5, 3.42], 0.05),
];
/** Vástagos y dirección. */
export const partesVastagos = () => [
  ...deLosDos([
    barra([XA, 7.3, 5.56], [XA, 9.45, 5.48], 0.13),
    barra([XT - 0.55, 6.3, 4.85], [XT - 0.35, 8.9, 4.85], 0.12),
    barra([9.35, 2.9, 3.3], [10.62, 2.68, 5.72], 0.1),
  ]),
  cilZ(0.2, [-3.4, 3.4], [9.35, 2.9], 0.04),
];
export const partesResortes = () =>
  deLosDos([
    resorte(0.62, 0.105, [6.78, 8.97], 5).translate(XA, 0, 5.54),
    resorte(0.6, 0.11, [3.74, 6.92], 6).translate(XT + 1.3, 0, 4.55),
  ]);

// ---- Llantas y frenos: las mismas piezas de la lección de frenos ----

export const LUGARES_RUEDA = [XA, XT] as const;
/** Lleva las piezas de la rueda, que miran a +X, a los cuatro lugares del carro. */
const enRuedas = (hacer: () => BufferGeometry[], solo: readonly number[] = LUGARES_RUEDA) =>
  solo.flatMap((x) => deLosDos(hacer().map((g) => haciaZ(g).translate(x, RY, RZ))));

const l = lugares(0, 0);
export const partesDiscos = () =>
  enRuedas(() => [...partesDisco({ grosor: DISCO.grosor, surcos: 0 })]);
export const partesCampanas = () => enRuedas(() => partesCampana(DISCO.grosor));
export const partesMazas = () => enRuedas(partesMaza);
export const partesCalipers = () =>
  enRuedas(() => partesCuerpo().map((g) => g.translate(l.cuerpo, 0, 0)));
const lasDos = (hacer: () => BufferGeometry[]) => [
  ...hacer().map((g) => g.translate(l.pastaExterior, 0, 0)),
  ...hacer().map((g) => g.translate(l.pastaInterior, 0, 0).rotateZ(Math.PI)),
];
export const partesPastas = () => enRuedas(() => lasDos(() => partesPasta(BALATA.pasta)));
export const partesPlacas = () => enRuedas(() => lasDos(() => partesPlaca(BALATA.pasta)));
export const partesHules = () => enRuedas(partesHule);
export const partesRines = () => enRuedas(partesRin);
