import { Shape, ShapeGeometry, Vector2 } from "three";
import { contorno, extruir, suavizar, type Esquina } from "../frenos/formas.ts";
import * as m from "../carro/motor.ts";
import {
  anillo,
  barra,
  barraZ,
  caja,
  cilY,
  cilZ,
  haciaY,
  manguera,
  type Tramo,
} from "../carro/piezas.ts";
import { lista } from "../carro/pinceles.ts";

/**
 * El motor de la lección con un corte al frente: del lado de la caja se ven dos cilindros con sus
 * pistones, y una ventana en el cárter deja ver el aceite. Mismos ejes que carro/motor.ts.
 */
const X = -0.12; // plano del corte; ahí mismo van los ejes de las bujías
const LARGO: Tramo = [-2.55, 2.55];
const CORTADOS = [-0.625, -1.875];
const ENTEROS = [0.625, 1.875];
const RADIO = 0.5; // cilindro por dentro
/** Metal que queda entre los cilindros, a lo largo de Z. */
const PAREDES: Tramo[] = [
  [-0.125, 0],
  [-1.375, -1.125],
  [-2.55, -2.375],
];

/** Lleva hacia arriba una planta dibujada en [x, z]. */
const levantar = (planta: readonly (readonly [number, number])[], [desde, hasta]: Tramo) =>
  suavizar(
    extruir(
      planta.map(([x, z]) => new Vector2(x, -z)),
      desde,
      hasta,
      0.03
    ).rotateX(-Math.PI / 2)
  );

const mediaLuna = (z: number) =>
  Array.from({ length: 25 }, (_, i) => {
    const t = (i / 24) * Math.PI;
    return [X - RADIO * Math.sin(t), z + RADIO * Math.cos(t)] as const;
  });
const partesBloque = () => [
  levantar(
    [
      [-1.42, 2.55],
      [1.42, 2.55],
      [1.42, 0],
      [X, 0],
      ...CORTADOS.flatMap(mediaLuna),
      [X, -2.55],
      [-1.42, -2.55],
    ],
    [0.85, 2.6]
  ),
  // Abajo está hueco: ahí gira el cigüeñal
  levantar(
    [
      [-1.42, 2.55],
      [1.42, 2.55],
      [1.42, 0],
      [-1.15, 0],
      [-1.15, -2.38],
      [X, -2.38],
      [X, -2.55],
      [-1.42, -2.55],
    ],
    [-0.5, 0.9]
  ),
  caja([-1.6, 1.6], [-0.6, 0.12], [0, 2.58], 0.08),
  caja([-1.6, -1.15], [-0.6, 0.12], [-2.58, 0.1], 0.08),
  ...ENTEROS.map((z) => cilY(0.6, [0.05, 2.5], [0.98, z], 0.12)),
];

/** Perfil [z, y] de la culata donde pasa el corte, con el hueco de arriba de cada pistón. */
const BOVEDA = 0.8;
const perfilCulata = () => {
  const hueco = (z: number): Esquina[] => [
    [z + RADIO, 2.66],
    [z + 0.24, 2.66 + BOVEDA, 0.12],
    [z - 0.24, 2.66 + BOVEDA, 0.12],
    [z - RADIO, 2.66],
  ];
  return contorno([[0, 3.76], [0, 2.66], ...CORTADOS.flatMap(hueco), [-2.55, 2.66], [-2.55, 3.76]]);
};
/** De [z, y] al plano YZ, mirando hacia +X. */
const partesCulata = () => [
  caja([-1.5, -0.65], [2.66, 3.76], LARGO, 0.08),
  caja([-1.5, 1.5], [2.66, 3.76], [0, 2.55], 0.08),
  suavizar(
    extruir(
      perfilCulata().map(({ x, y }) => new Vector2(-x, y)),
      -0.75,
      X,
      0.01
    ).rotateY(Math.PI / 2)
  ),
  ...ENTEROS.map((z) => caja([1.4, 1.62], [2.86, 3.46], [z - 0.42, z + 0.42], 0.08)),
];

/** Caras planas por donde pasó el corte. */
const partesCorte = () => {
  const cara = (z: Tramo, y: Tramo) =>
    new ShapeGeometry(
      new Shape([
        new Vector2(-z[1], y[0]),
        new Vector2(-z[0], y[0]),
        new Vector2(-z[0], y[1]),
        new Vector2(-z[1], y[1]),
      ])
    );
  return [
    ...PAREDES.map((z) => cara(z, [0.88, 2.57])),
    cara([-2.52, -2.41], [-0.47, 0.88]),
    new ShapeGeometry(new Shape(perfilCulata().map(({ x, y }) => new Vector2(-x, y)))),
  ].map((g) => g.rotateY(Math.PI / 2).translate(X + 0.006, 0, 0));
};

const partesJunta = () => [
  caja([-1.47, 1.47], [2.58, 2.68], [0, 2.53], 0.02),
  ...PAREDES.map((z) => caja([-1.47, X - 0.01], [2.58, 2.68], z, 0.02)),
];

// ---- Pistones, bielas y cigüeñal ----

const CODO = 0.45; // cuánto se sale cada codo del cigüeñal
const BIELA = 1.45;
/** El de la orilla está arriba y el de adentro abajo. */
const PISTONES = CORTADOS.map((z, i) => ({ z, codo: i === 0 ? -CODO : CODO }));
const RADIO_PISTON = RADIO - 0.03;
const partesPistones = () =>
  PISTONES.map(({ z, codo }) => {
    const perno = codo + BIELA;
    return cilY(RADIO_PISTON, [perno - 0.28, perno + 0.36], [X, z], 0.04);
  });
const partesAnillos = () =>
  PISTONES.flatMap(({ z, codo }) =>
    [0.05, 0.16, 0.27].map((y) =>
      haciaY(anillo([RADIO - 0.1, RADIO - 0.015], [0, 0.045], 0.008)).translate(
        X,
        codo + BIELA + y - 0.02,
        z
      )
    )
  );
const partesBielas = () =>
  PISTONES.flatMap(({ z, codo }) => [
    barra([0, codo, z], [X, codo + BIELA - 0.2, z], 0.13),
    cilZ(0.3, [z - 0.14, z + 0.14], [0, codo], 0.03),
  ]);
const partesCiguenal = () => [
  cilZ(0.24, [-2.4, 0.05], [0, 0], 0.02),
  ...PISTONES.flatMap(({ z, codo }) => [
    cilZ(0.19, [z - 0.4, z + 0.4], [0, codo], 0.02),
    ...[-1, 1].map((lado) => {
      const en = z + lado * 0.34;
      const [abajo, arriba] = [Math.min(codo, -codo * 0.9), Math.max(codo, -codo * 0.9)];
      return caja([-0.28, 0.28], [abajo - 0.24, arriba + 0.24], [en - 0.09, en + 0.09], 0.06);
    }),
  ]),
];

// ---- Cárter con su ventana ----

const VENTANA = { z: [-2.1, 0.42] as Tramo, abajo: -1.5 };
/** Pared y piso del cárter donde está la ventana: le falta el frente de arriba. */
const FONDO: Esquina[] = [
  [-1.45, -0.7],
  [-1.34, -1.2],
  [-1.3, -1.5, 0.12],
  [-1.0, -1.84, 0.2],
  [0.82, -2.08, 0.1],
  [1.32, -1.58, 0.1],
  [1.33, VENTANA.abajo],
  [1.2, VENTANA.abajo],
  [0.76, -1.94],
  [-0.92, -1.71],
  [-1.17, -1.45],
  [-1.24, -0.7],
];
const LLENO: Esquina[] = [
  [-1.45, -0.7],
  [1.45, -0.7],
  [1.33, -1.3],
  [1.32, -1.58, 0.1],
  [0.82, -2.08, 0.1],
  [-1.0, -1.84, 0.2],
  [-1.3, -1.5, 0.12],
];
const ALTAS: Esquina[] = [
  [-1.45, -0.7],
  [1.45, -0.7],
  [1.34, -1.2, 0.12],
  [-1.34, -1.2, 0.12],
];
const partesCarter = () => [
  caja([-1.64, 1.64], [-0.74, -0.6], [-2.6, 2.6], 0.03),
  barraZ(LLENO, [-2.44, VENTANA.z[0]], 0.04),
  barraZ(LLENO, [VENTANA.z[1], 0.7], 0.04),
  barraZ(ALTAS, [0.6, 2.44], 0.06),
  barraZ(FONDO, [VENTANA.z[0] - 0.05, VENTANA.z[1] + 0.05], 0.01),
];
/** Forro claro por dentro, para que se note hasta dónde llega el aceite. */
const partesForro = () => [
  barraZ(
    [
      [-1.16, -0.77],
      [-1.15, -1.45],
      [-0.91, -1.7],
      [0.76, -1.93],
      [1.19, -1.5],
      [1.13, -1.5],
      [0.73, -1.88],
      [-0.88, -1.65],
      [-1.09, -1.42],
      [-1.1, -0.77],
    ],
    [VENTANA.z[0] + 0.001, VENTANA.z[1] - 0.001],
    0.005
  ),
];
/** Marco de la ventana, del mismo color que las demás caras del corte. */
const partesMarco = () => {
  const { z, abajo } = VENTANA;
  const lado = (en: number) =>
    manguera(
      [
        [1.46, -0.76, en],
        [1.345, -1.35, en],
        [1.335, abajo, en],
      ],
      0.045
    );
  return [...lado(z[0]), ...lado(z[1]), barra([1.335, abajo, z[0]], [1.335, abajo, z[1]], 0.045)];
};
/** Aceite que se ve por la ventana. Mide 1 de alto; se estira hasta su nivel. */
export const CARTER = { piso: -1.96, lleno: -0.95 } as const;
export const partesAceiteCarter = () => [
  caja([-1.1, 1.14], [0, 1], [VENTANA.z[0] + 0.03, VENTANA.z[1] - 0.03], 0.01),
];

// ---- Lo demás es igual que en el motor completo ----

export const motorCorte = lista(() => [
  ["cuerpo", partesBloque(), partesCulata(), m.partesTapaBanda(), m.partesBaseFiltro()],
  ["tapa", m.partesTapa(), m.partesOrejasTapa(), m.partesMultiple()],
  [
    "detalle",
    partesCorte(),
    partesMarco(),
    partesForro(),
    [m.geometriaCuello()],
    m.partesTornillosTapa(),
  ],
  [
    "oscuro",
    partesCarter(),
    partesJunta(),
    m.partesPozos(),
    m.partesAgua().slice(3), // solo la entrada: la salida estaba en la esquina que se cortó
  ],
  ["hule", m.partesFondoAgua().slice(1), m.partesRosca(), m.partesTornillosCarter()],
]);
export const adentro = lista(() => [
  ["cuerpo", partesPistones()],
  ["oscuro", partesBielas()],
  ["detalle", partesCiguenal()],
  ["hule", partesAnillos()],
]);

// ---- Caja del filtro de aire, abierta, con su panel aparte ----

const { x: AX, y: AY, z: AZ } = m.CAJA_AIRE;
export const partesCajaAbierta = () => {
  const G = 0.14;
  return [
    caja(AX, [AY[0], AY[0] + G], AZ, 0.05),
    caja([AX[0], AX[0] + G], [AY[0], 3.2], AZ, 0.05),
    caja([AX[1] - G, AX[1]], [AY[0], 3.2], AZ, 0.05),
    caja(AX, [AY[0], 3.2], [AZ[0], AZ[0] + G], 0.05),
    caja(AX, [AY[0], 3.2], [AZ[1] - G, AZ[1]], 0.05),
    caja([-1.35, -0.75], [0.9, 2.5], [-4.75, -4.2], 0.08),
  ];
};
/** Ceja donde descansa el panel. */
export const partesCejaAire = () => {
  const [x, z, G]: [Tramo, Tramo, number] = [
    [AX[0] - 0.06, AX[1] + 0.06],
    [AZ[0] - 0.06, AZ[1] + 0.06],
    0.18,
  ];
  const y: Tramo = [3.12, 3.27];
  return [
    caja(x, y, [z[0], z[0] + G], 0.04),
    caja(x, y, [z[1] - G, z[1]], 0.04),
    caja([x[0], x[0] + G], y, z, 0.04),
    caja([x[1] - G, x[1]], y, z, 0.04),
  ];
};
/** Tapa con el origen en su bisagra, del lado de atrás. */
export const BISAGRA_AIRE = [AX[0], 3.3, (AZ[0] + AZ[1]) / 2] as const;
export const partesTapaCaja = () =>
  m.partesTapaAire().map((g) => g.translate(-BISAGRA_AIRE[0], -BISAGRA_AIRE[1], -BISAGRA_AIRE[2]));
/** El ducto sale de la caja de abajo, para que la tapa abra sola. */
export const partesDuctoAire = () =>
  manguera(
    [
      [-2.0, 2.84, -3.35],
      [-2.2, 2.86, -3.08],
      [-2.44, 3.0, -2.75],
      [-2.5, 3.1, -2.3],
    ],
    0.32
  );
export const cajaAire = lista(() => [
  ["cuerpo", partesCajaAbierta()],
  ["detalle", partesCejaAire()],
  ["oscuro", partesDuctoAire()],
]);
export const tapaAire = lista(() => [["tapa", partesTapaCaja()]]);

/** Lugar del panel: va metido en la caja, sin tocar las paredes ni la tapa. */
export const LUGAR_PANEL = [(AX[0] + AX[1]) / 2, 2.97, (AZ[0] + AZ[1]) / 2] as const;
const PANEL = { x: 0.94, z: 0.79, alto: 0.3 } as const;
export const partesMarcoPanel = () => {
  const { x, z, alto } = PANEL;
  return [
    ...[-1, 1].map((l) => caja([-x, x], [0, alto], l > 0 ? [z - 0.14, z] : [-z, -z + 0.14], 0.04)),
    ...[-1, 1].map((l) => caja(l > 0 ? [x - 0.14, x] : [-x, -x + 0.14], [0, alto], [-z, z], 0.04)),
  ];
};
/** Papel doblado en zigzag. */
export const partesPliegues = () => {
  const { x, z, alto } = PANEL;
  const n = 11;
  const paso = (2 * (x - 0.13)) / n;
  return Array.from({ length: n }, (_, i) => {
    const en = -(x - 0.13) + (i + 0.5) * paso;
    return barraZ(
      [
        [en - paso / 2, 0.05],
        [en + paso / 2, 0.05],
        [en, alto - 0.02, 0.012],
      ],
      [-z + 0.12, z - 0.12],
      0.005
    );
  });
};
export const panel = lista(() => [
  ["oscuro", partesMarcoPanel()],
  ["cuerpo", partesPliegues()],
]);
