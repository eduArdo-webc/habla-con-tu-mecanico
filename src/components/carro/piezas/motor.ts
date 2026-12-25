import { Shape, ShapeGeometry, Vector2 } from "three";
import { vueltas } from "./detalle";
import { contorno, extruir, suavizar, tornear, type Esquina } from "./formas";
import {
  anillo,
  barra,
  barraZ,
  caja,
  cilX,
  cilY,
  cilZ,
  haciaY,
  haciaZ,
  levantar,
  manguera,
  tornillo,
  type Punto,
  type Tramo,
} from "./basicas";
import { lista } from "./pinceles";

/**
 * Lo que no se mueve del motor: 4 cilindros en línea, atravesado, con un corte al frente. Del lado
 * de la caja se ven dos cilindros por dentro y una ventana en el cárter deja ver el aceite.
 * El origen es el centro del cigüeñal. X: frente del carro. Y: arriba. +Z: lado de la banda.
 * -Z: lado de la caja de velocidades. Lo que se mueve está en movimiento.ts.
 */
export const CORTE = {
  x: -0.12, // plano del corte; ahí mismo van los ejes de los cilindros y de las bujías
  cilindros: [-0.625, -1.875],
  radio: 0.5, // cilindro por dentro
} as const;
const { x: X, cilindros: CORTADOS, radio: RADIO } = CORTE;
const LARGO: Tramo = [-2.55, 2.55];
const ENTEROS = [0.625, 1.875];
export const CILINDROS = [-1.875, -0.625, 0.625, 1.875] as const;
/** Metal que queda entre los cilindros, a lo largo de Z. */
const PAREDES: Tramo[] = [
  [-0.125, 0],
  [-1.375, -1.125],
  [-2.55, -2.375],
];

// ---- Bloque y culata ----

const mediaLuna = (z: number) => {
  const pasos = vueltas(RADIO) / 2;
  return Array.from({ length: pasos + 1 }, (_, i): Tramo => {
    const t = (i / pasos) * Math.PI;
    return [X - RADIO * Math.sin(t), z + RADIO * Math.cos(t)];
  });
};
export const partesBloque = () => [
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
const perfilCulata = () => {
  const BOVEDA = 0.8;
  const hueco = (z: number): Esquina[] => [
    [z + RADIO, 2.66],
    [z + 0.24, 2.66 + BOVEDA, 0.12],
    [z - 0.24, 2.66 + BOVEDA, 0.12],
    [z - RADIO, 2.66],
  ];
  return contorno([
    [0, 3.76],
    [0, 2.66],
    ...CORTADOS.flatMap(hueco),
    [-2.55, 2.66],
    [-2.55, 3.76],
  ]).map(({ x, y }) => new Vector2(-x, y)); // de [z, y] al plano YZ, mirando hacia +X
};
export const partesCulata = () => [
  caja([-1.5, -0.65], [2.66, 3.76], LARGO, 0.08),
  caja([-1.5, 1.5], [2.66, 3.76], [0, 2.55], 0.08),
  suavizar(extruir(perfilCulata(), -0.75, X, 0.01).rotateY(Math.PI / 2)),
  ...ENTEROS.map((z) => caja([1.4, 1.62], [2.86, 3.46], [z - 0.42, z + 0.42], 0.08)),
];

/** Caras planas por donde pasó el corte. */
export const partesCorte = () => {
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
    new ShapeGeometry(new Shape(perfilCulata())),
  ].map((g) => g.rotateY(Math.PI / 2).translate(X + 0.006, 0, 0));
};

/** Junta entre el bloque y la culata. */
const partesJunta = () => [
  caja([-1.47, 1.47], [2.58, 2.68], [0, 2.53], 0.02),
  ...PAREDES.map((z) => caja([-1.47, X - 0.01], [2.58, 2.68], z, 0.02)),
  // Detrás de los cilindros, para que no se vea luz entre el bloque y la culata
  caja([-1.47, X - RADIO - 0.02], [2.58, 2.68], [-2.53, 0.1], 0.02),
];

// ---- Tapa de punterías ----

const TECHO = 4.6;
const TORNILLOS_TAPA = [-2.05, -0.7, 0.7, 2.05].flatMap((z): Tramo[] => [
  [-1.5, z],
  [1.5, z],
]);
const partesTapa = () => [
  barraZ(
    [
      [-1.4, 3.86, 0.05],
      [1.4, 3.86, 0.05],
      [1.36, 4.2, 0.12],
      [1.02, TECHO, 0.16],
      [-1.02, TECHO, 0.16],
      [-1.36, 4.2, 0.12],
    ],
    [-2.42, 2.42],
    0.1
  ),
  caja([-1.5, 1.5], [3.74, 3.9], [-2.5, 2.5], 0.05),
  ...TORNILLOS_TAPA.map((en) => cilY(0.19, [3.72, 3.98], en, 0.04)),
];
const partesTornillosTapa = () =>
  TORNILLOS_TAPA.map(([x, z]) => haciaY(tornillo(0.12, 0.12)).translate(x, 3.97, z));

/** Tapón del aceite, por donde se llena, y su cuello. */
const TAPON_ACEITE: Tramo = [0.62, 1.25];
const partesCuello = () => [cilY(0.34, [TECHO - 0.05, TECHO + 0.16], TAPON_ACEITE, 0.02)];
const partesTaponAceite = () => {
  const [x, z] = TAPON_ACEITE;
  return [
    cilY(0.42, [TECHO + 0.17, TECHO + 0.4], TAPON_ACEITE, 0.05),
    caja([x - 0.36, x + 0.36], [TECHO + 0.36, TECHO + 0.56], [z - 0.09, z + 0.09], 0.05),
  ];
};

/** Varilla para medir el aceite: entra por la parte del bloque que quedó entera. */
const partesVarilla = () => {
  const z = 0.1;
  return [
    barra([1.5, 1.2, z], [1.86, 4.0, z], 0.07),
    haciaZ(anillo([0.11, 0.21], [-0.05, 0.05], 0.03)).translate(1.88, 4.18, z),
  ];
};

// ---- Bujías: el origen es donde la bujía entra al motor; sale hacia arriba ----

export const LUGARES_BUJIAS = CILINDROS.map((z): Punto => [X, TECHO, z]);
const partesPozos = () =>
  LUGARES_BUJIAS.map(([x, y, z]) => haciaY(anillo([0.2, 0.34], [-0.04, 0.07])).translate(x, y, z));
/** Cerámica blanca con sus costillas. */
const partesPorcelana = () => [
  haciaY(
    tornear([
      [0.1, 0],
      [0.1, 0.15, 0.02],
      ...[0.24, 0.35, 0.46].flatMap((y): Esquina[] => [
        [y, 0.143],
        [y, 0.165, 0.015],
        [y + 0.05, 0.165, 0.015],
        [y + 0.05, 0.135],
      ]),
      [0.62, 0.12, 0.02],
      [0.62, 0],
    ])
  ),
];
const partesMetalBujia = () => [
  haciaY(tornillo(0.19, 0.2)).translate(0, -0.08, 0),
  cilY(0.075, [0.6, 0.82], [0, 0], 0.02),
  // Rosca
  haciaY(
    tornear([
      [-0.95, 0],
      [-0.95, 0.115],
      ...Array.from({ length: 7 }, (_, i): Esquina[] => [
        [-0.87 + i * 0.1, 0.115],
        [-0.835 + i * 0.1, 0.145],
        [-0.8 + i * 0.1, 0.115],
      ]).flat(),
      [-0.05, 0.115],
      [-0.05, 0],
    ])
  ),
  // Electrodos
  cilY(0.035, [-1.08, -0.9], [0, 0], 0.01),
  ...manguera(
    [
      [0.1, -0.92, 0],
      [0.1, -1.1, 0],
      [0.06, -1.17, 0],
      [-0.03, -1.17, 0],
    ],
    0.03
  ),
];
export const bujia = lista(() => [
  ["cuerpo", partesPorcelana()],
  ["oscuro", partesMetalBujia()],
]);

// ---- Cárter con su ventana ----

/** Abarca los dos cilindros cortados, para que el cigüeñal tenga dónde girar. */
const VENTANA = { z: [-2.34, 0.42] as Tramo, abajo: -1.5 };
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
/**
 * Ceja con la que el cárter se atornilla al bloque. Donde está el corte es solo un marco: por el
 * hueco pasan los contrapesos del cigüeñal y las cabezas de las bielas.
 */
export const partesCeja = () => [
  levantar(
    [
      [-1.64, 2.6],
      [1.64, 2.6],
      [1.64, -2.6],
      [-1.64, -2.6],
    ],
    [-0.74, -0.6],
    0.03,
    [
      [
        [-1.2, -0.04],
        [1.32, -0.04],
        [1.32, -2.38],
        [-1.2, -2.38],
      ],
    ]
  ),
];
export const partesCarter = () => [
  ...partesCeja(),
  barraZ(LLENO, [-2.5, VENTANA.z[0]], 0.04),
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
const partesTornillosCarter = () =>
  [-2.1, -1.05, 1.05, 2.1].flatMap((z) =>
    [-1.55, 1.55].map((x) => haciaY(tornillo(0.09, 0.1)).rotateX(Math.PI).translate(x, -0.74, z))
  );
/** Tapón de vaciado, en la orilla más baja del cárter. Sale en diagonal hacia abajo. */
const partesTaponVaciado = () =>
  [
    cilX(0.3, [0, 0.07], [0, 0], 0.02),
    tornillo(0.235, 0.27).translate(0.06, 0, 0),
    cilX(0.13, [-0.42, 0], [0, 0], 0.02),
  ].map((g) => g.rotateZ(-Math.PI / 4).translate(1.07, -1.83, -0.85));

/** Altura del aceite, con el motor apagado y encendido. Queda abajo de donde llega el cigüeñal. */
export const NIVEL_ACEITE = -0.95;
/** Aceite que se ve por la ventana: sigue la forma del forro, sin tocarlo. */
export const partesAceite = () => [
  barraZ(
    [
      [-1.088, NIVEL_ACEITE],
      [-1.078, -1.412],
      [-0.872, -1.638],
      [0.725, -1.866],
      [1.11, -1.5],
      [1.11, NIVEL_ACEITE],
    ],
    [VENTANA.z[0] + 0.03, VENTANA.z[1] - 0.05],
    0.01
  ),
];
export const carter = lista(() => [
  ["oscuro", partesCarter()],
  ["detalle", partesForro(), partesMarco(), partesTaponVaciado()],
  ["hule", partesTornillosCarter()],
]);
/** Va aparte para poder pintarlo de aceite nuevo o usado (ver ACEITE_NUEVO). */
export const aceite = lista(() => [["hule", partesAceite()]]);

// ---- Filtro de aceite: el origen es su cara de apoyo; crece hacia +X ----

export const LUGAR_FILTRO: Punto = [1.86, 0.42, 0.42];
/** Base en el bloque donde se enrosca. */
const partesBaseFiltro = () => {
  const [x, y, z] = LUGAR_FILTRO;
  return [
    cilX(0.74, [1.3, x], [y, z], 0.05),
    caja([1.2, 1.7], [y - 0.5, y + 0.95], [z - 0.45, z + 0.45], 0.1),
  ];
};
const partesBote = () => {
  const [r, largo, canales] = [0.72, 1.65, 14];
  return [
    tornear([
      [0.1, 0],
      [0.1, r - 0.05],
      [0.06, r + 0.03, 0.03],
      [0.2, r + 0.03, 0.04],
      [0.24, r, 0.02],
      [largo - 0.02, r - 0.03, 0.24],
      [largo, 0.3, 0.1],
      [largo - 0.05, 0],
    ]),
    // Canales para agarrarlo con la llave
    ...Array.from({ length: canales }, (_, i) =>
      caja([largo - 0.5, largo - 0.16], [r - 0.12, r + 0.02], [-0.09, 0.09], 0.03).rotateX(
        (i * 2 * Math.PI) / canales
      )
    ),
  ];
};
/** Franja pintada alrededor del bote. */
const partesFranja = () => [
  tornear([
    [0.36, 0.67],
    [0.36, 0.732],
    [0.98, 0.716],
    [0.98, 0.67],
  ]),
];
export const filtroAceite = lista(() => [
  ["cuerpo", partesBote()],
  ["tapa", partesFranja()],
  // Empaque de hule de la cara de apoyo
  ["hule", [anillo([0.46, 0.62], [0, 0.12], 0.03)]],
]);

// ---- Aire: caja del filtro, ducto y múltiple de admisión ----

const AIRE = { x: [-2.9, -0.7], y: [2.45, 3.85], z: [-5.45, -3.55] } as const;
const partesCajaAire = () => {
  const { x, y, z } = AIRE;
  return [
    caja(x, [y[0], 3.2], z, 0.12),
    // Pata que la apoya en la caja de velocidades
    caja([-1.35, -0.75], [0.9, 2.5], [-4.75, -4.2], 0.08),
    caja([x[0] - 0.06, x[1] + 0.06], [3.14, 3.3], [z[0] - 0.06, z[1] + 0.06], 0.05),
  ];
};
const partesTapaAire = () => {
  const { x, y, z } = AIRE;
  return [
    caja(x, [3.28, y[1]], z, 0.16),
    ...[-2.3, -1.8, -1.3].map((c) =>
      caja([c - 0.09, c + 0.09], [y[1] - 0.05, y[1] + 0.06], [z[0] + 0.3, z[1] - 0.3], 0.04)
    ),
  ];
};
const partesDucto = () => [
  ...manguera(
    [
      [-2.3, 3.5, -3.75],
      [-2.42, 3.45, -3.2],
      [-2.5, 3.2, -2.75],
      [-2.5, 3.1, -2.3],
    ],
    0.36,
    false
  ),
  ...[-3.35, -3.15, -2.95].map((z) =>
    haciaZ(anillo([0.3, 0.42], [z, z + 0.08])).translate(
      -2.4 - (z + 3.35) * 0.25,
      3.45 + (z + 3.35) * -0.35,
      0
    )
  ),
];
export const filtroAire = lista(() => [
  ["cuerpo", partesCajaAire()],
  ["tapa", partesTapaAire()],
  ["oscuro", partesDucto()],
]);
const partesMultiple = () => [
  cilZ(0.52, [-2.0, 2.1], [-2.5, 3.1], 0.2),
  cilZ(0.46, [-2.35, -2.0], [-2.5, 3.1], 0.04),
  ...CILINDROS.flatMap((z) =>
    manguera(
      [
        [-1.4, 3.15, z],
        [-1.75, 3.2, z],
        [-2.4, 3.1, z],
      ],
      0.27,
      false
    )
  ),
];

// ---- Entrada de agua y cubierta de la banda ----

/** De aquí sale la manguera de abajo. La salida estaba en la esquina que se cortó. */
export const ENTRADA_AGUA: Punto = [1.95, 1.15, 1.75];
const partesAgua = () => {
  const [x, y, z] = ENTRADA_AGUA;
  return [
    anillo([0.17, 0.26], [x - 0.6, x], 0.03).translate(0, y, z),
    anillo([0.17, 0.3], [x - 0.14, x - 0.05], 0.03).translate(0, y, z),
    cilX(0.38, [x - 0.62, x - 0.34], [y, z], 0.05),
  ];
};
/** Fondo oscuro de la boca de agua, para cuando no lleva manguera. */
const partesFondoAgua = () => {
  const [x, y, z] = ENTRADA_AGUA;
  return [cilX(0.18, [x - 0.5, x - 0.3], [y, z], 0)];
};
const partesTapaBanda = () => [
  barraZ(
    [
      [-1.15, -0.55, 0.3],
      [1.15, -0.55, 0.3],
      [1.3, 0.6, 0.4],
      [1.35, 3.7, 0.35],
      [-1.35, 3.7, 0.35],
      [-1.3, 0.6, 0.4],
    ],
    [2.45, 2.8],
    0.08
  ),
];

/** Todo lo que no se toca por separado: bloque, culata, tapas, múltiple y varilla. */
export const bloque = lista(() => [
  ["cuerpo", partesBloque(), partesCulata(), partesTapaBanda(), partesBaseFiltro()],
  ["tapa", partesTapa(), partesMultiple()],
  ["detalle", partesCorte(), partesCuello(), partesTornillosTapa(), partesVarilla()],
  ["oscuro", partesJunta(), partesPozos(), partesAgua()],
  ["hule", partesFondoAgua(), partesTaponAceite()],
]);
