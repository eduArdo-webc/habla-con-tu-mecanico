import type { BufferGeometry } from "three";
import { tornear, type Esquina } from "../frenos/formas.ts";
import {
  anillo,
  banda,
  barra,
  barraZ,
  caja,
  cilX,
  cilY,
  cilZ,
  haciaY,
  haciaZ,
  manguera,
  polea,
  tornillo,
  vueltaDeBanda,
  type Polea,
  type Punto,
  type Tramo,
} from "./piezas.ts";

/**
 * Motor de 4 cilindros en línea, atravesado. El origen es el centro del cigüeñal.
 * X: frente del carro. Y: arriba. +Z: lado de la banda. -Z: lado de la caja de velocidades.
 */
const LARGO: Tramo = [-2.55, 2.55];
export const CILINDROS = [-1.875, -0.625, 0.625, 1.875] as const;

const enLinea = (valores: readonly number[], hacer: (z: number) => BufferGeometry) =>
  valores.map(hacer);

export const partesBloque = () => [
  caja([-1.42, 1.42], [-0.5, 2.6], LARGO, 0.1),
  caja([-1.6, 1.6], [-0.6, 0.12], [-2.58, 2.58], 0.1),
  // Se nota dónde va cada cilindro
  ...enLinea(CILINDROS, (z) => cilY(0.6, [0.05, 2.5], [0.98, z], 0.12)),
  ...enLinea(CILINDROS, (z) => cilY(0.6, [0.05, 2.5], [-0.98, z], 0.12)),
];

export const partesCulata = () => [
  caja([-1.5, 1.5], [2.66, 3.76], LARGO, 0.1),
  ...enLinea(CILINDROS, (z) => caja([1.4, 1.62], [2.86, 3.46], [z - 0.42, z + 0.42], 0.08)),
];

/** Junta entre el bloque y la culata. */
export const partesJunta = () => [caja([-1.47, 1.47], [2.58, 2.68], [-2.53, 2.53], 0.02)];

const TECHO = 4.6;
export const partesTapa = () => [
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
];
const TORNILLOS_TAPA = [-2.05, -0.7, 0.7, 2.05].flatMap((z) => [
  [-1.5, z],
  [1.5, z],
]) as Tramo[];
export const partesOrejasTapa = () =>
  TORNILLOS_TAPA.map((en) => cilY(0.19, [3.72, 3.98], en, 0.04));
export const partesTornillosTapa = () =>
  TORNILLOS_TAPA.map(([x, z]) => haciaY(tornillo(0.12, 0.12)).translate(x, 3.97, z));

/** Tapón del aceite: por aquí se llena. */
export const TAPON_ACEITE = [0.62, TECHO, 1.25] as const;
export const geometriaCuello = () =>
  cilY(0.34, [TECHO - 0.05, TECHO + 0.16], [TAPON_ACEITE[0], TAPON_ACEITE[2]], 0.02);
/** Con su asiento en el origen. */
export const partesTaponAceite = () => [
  cilY(0.42, [0.17, 0.4], [0, 0], 0.05),
  caja([-0.36, 0.36], [0.36, 0.56], [-0.09, 0.09], 0.05),
];

// ---- Bujías: el origen es donde la bujía entra al motor; sale hacia arriba ----

export const LUGAR_BUJIA = (cilindro: number): Punto => [-0.12, TECHO, CILINDROS[cilindro]];
export const partesPozos = () =>
  CILINDROS.map((_, i) => {
    const [x, y, z] = LUGAR_BUJIA(i);
    return haciaY(anillo([0.2, 0.34], [-0.04, 0.07])).translate(x, y, z);
  });
/** Cerámica blanca y terminal. */
export const partesPorcelana = () => [
  haciaY(
    tornear(
      [
        [0.1, 0],
        [0.1, 0.15, 0.02],
        [0.62, 0.12, 0.02],
        [0.62, 0],
      ],
      32
    )
  ),
  ...[0.24, 0.35, 0.46].map((y) => haciaY(anillo([0.1, 0.165], [y, y + 0.05], 0.02))),
];
export const partesMetalBujia = () => [
  haciaY(tornillo(0.19, 0.2)).translate(0, -0.08, 0),
  cilY(0.075, [0.6, 0.82], [0, 0], 0.02),
  cilY(0.12, [-0.95, -0.05], [0, 0], 0.01),
  ...Array.from({ length: 7 }, (_, i) =>
    haciaY(anillo([0.1, 0.145], [-0.86 + i * 0.1, -0.81 + i * 0.1], 0.01))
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

// ---- Cárter y tapón de vaciado ----

export const partesCarter = () => [
  caja([-1.64, 1.64], [-0.74, -0.6], [-2.6, 2.6], 0.03),
  barraZ(
    [
      [-1.45, -0.7],
      [1.45, -0.7],
      [1.34, -1.2, 0.12],
      [-1.34, -1.2, 0.12],
    ],
    [-2.44, 2.44],
    0.08
  ),
  // Parte honda: el piso baja hacia el tapón
  barraZ(
    [
      [-1.34, -1],
      [1.34, -1],
      [1.32, -1.58, 0.1],
      [0.82, -2.08, 0.1],
      [-1.0, -1.84, 0.2],
      [-1.3, -1.5, 0.12],
    ],
    [-2.4, 0.7],
    0.12
  ),
];
export const partesTornillosCarter = () =>
  [-2.1, -1.05, 1.05, 2.1].flatMap((z) =>
    [-1.55, 1.55].map((x) => haciaY(tornillo(0.09, 0.1)).rotateX(Math.PI).translate(x, -0.74, z))
  );

/** Tapón de vaciado, en la orilla más baja del cárter. Sale en diagonal hacia abajo. */
export const TAPON_VACIADO = { en: [1.07, -1.83, -0.85] as Punto, angulo: -Math.PI / 4 };
/** Con su asiento en el origen y apuntando a +X. */
export const partesTaponVaciado = () => [
  cilX(0.3, [0, 0.07], [0, 0], 0.02),
  tornillo(0.235, 0.27).translate(0.06, 0, 0),
  cilX(0.13, [-0.42, 0], [0, 0], 0.02),
];

// ---- Filtro de aceite: el origen es su cara de apoyo; crece hacia +X ----

export const LUGAR_FILTRO = [1.86, 0.42, 0.42] as const;
export const FILTRO = { radio: 0.72, largo: 1.65 } as const;
/** Base en el bloque donde se enrosca. */
export const partesBaseFiltro = () => {
  const [x, y, z] = LUGAR_FILTRO;
  return [
    cilX(0.74, [1.3, x], [y, z], 0.05),
    caja([1.2, 1.7], [y - 0.5, y + 0.95], [z - 0.45, z + 0.45], 0.1),
  ];
};
export const partesRosca = () => {
  const [x, y, z] = LUGAR_FILTRO;
  return [
    cilX(0.2, [x - 0.1, x + 0.4], [y, z], 0.02),
    ...Array.from({ length: 5 }, (_, i) =>
      anillo([0.18, 0.235], [x + 0.05 + i * 0.07, x + 0.085 + i * 0.07], 0.008).translate(0, y, z)
    ),
  ];
};
export const partesBote = () => {
  const { radio: r, largo } = FILTRO;
  const canales = 14;
  return [
    tornear([
      [0.1, 0.24],
      [0.1, r - 0.05],
      [0.06, r + 0.03, 0.03],
      [0.2, r + 0.03, 0.04],
      [0.24, r, 0.02],
      [largo - 0.02, r - 0.03, 0.24],
      [largo, 0.3, 0.1],
      [largo - 0.05, 0],
      [0.46, 0],
      [0.46, 0.24],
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
export const partesFranja = () => {
  const r = FILTRO.radio;
  return [
    tornear([
      [0.36, r - 0.05],
      [0.36, r + 0.012],
      [0.98, r - 0.004],
      [0.98, r - 0.05],
    ]),
  ];
};
/** Empaque de hule de la cara de apoyo. */
export const partesEmpaque = () => [anillo([0.46, 0.62], [0, 0.12], 0.03)];

// ---- Lado de la banda ----

const PLANO: Tramo = [2.98, 3.42];
export const POLEAS = {
  ciguenal: { en: [0, 0], radio: 0.95 },
  alternador: { en: [2.42, 2.72], radio: 0.4 },
  bomba: { en: [-0.4, 2.5], radio: 0.56 },
} as const satisfies Record<string, Polea>;

export const partesTapaBanda = () => [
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
const EN_LA_BANDA = [POLEAS.ciguenal, POLEAS.alternador, POLEAS.bomba];
export const geometriaBanda = () => banda(EN_LA_BANDA, [PLANO[0] + 0.07, PLANO[1] - 0.07]);

export type NombrePolea = keyof typeof POLEAS;
const EJES = { ciguenal: 0.4, bomba: 0.3, alternador: 0.16 } as const;
/** Una polea con su centro en el origen, para que pueda girar. */
export const partesPolea = (nombre: NombrePolea) => [
  polea({ en: [0, 0], radio: POLEAS[nombre].radio }, PLANO),
  cilZ(EJES[nombre], [nombre === "alternador" ? 2.45 : 2.7, 3.0], [0, 0], 0.02),
];
/** Tornillo del centro y tres hoyos para que se note que gira. */
export const partesCentro = (nombre: NombrePolea) => {
  const { radio } = POLEAS[nombre];
  return [
    haciaZ(tornillo(radio * 0.2, 0.12)).translate(0, 0, PLANO[1] + 0.01),
    ...[0, 1, 2].map((i) =>
      cilZ(radio * 0.13, [PLANO[1] - 0.2, PLANO[1] - 0.14], [radio * 0.51, 0], 0.01).rotateZ(
        (i * 2 * Math.PI) / 3
      )
    ),
  ];
};

const CAMINO_BANDA = vueltaDeBanda(EN_LA_BANDA, 0.09);
const LARGOS_BANDA = CAMINO_BANDA.map((p, i) =>
  p.distanceTo(CAMINO_BANDA[(i + 1) % CAMINO_BANDA.length])
);
const VUELTA_BANDA = LARGOS_BANDA.reduce((a, b) => a + b, 0);
export const MARCAS_BANDA = 7;
/** Lugar y ángulo de una marca de la banda cuando ya avanzó `d`, en el sentido del reloj. */
export const enBanda = (marca: number, d: number) => {
  const vueltas = marca / MARCAS_BANDA - d / VUELTA_BANDA;
  let falta = (vueltas - Math.floor(vueltas)) * VUELTA_BANDA;
  let i = 0;
  while (falta > LARGOS_BANDA[i] && i < LARGOS_BANDA.length - 1) falta -= LARGOS_BANDA[i++];
  const [a, b] = [CAMINO_BANDA[i], CAMINO_BANDA[(i + 1) % CAMINO_BANDA.length]];
  const p = a.clone().lerp(b, falta / LARGOS_BANDA[i]);
  return { x: p.x, y: p.y, angulo: Math.atan2(b.y - a.y, b.x - a.x) };
};
export const geometriaMarcaBanda = () =>
  caja([-0.13, 0.13], [-0.03, 0.03], [PLANO[0] + 0.1, PLANO[1] - 0.1], 0.02);

// ---- Alternador: aparte, porque es del sistema eléctrico ----

const [AX, AY] = POLEAS.alternador.en;
export const partesAlternador = () => [
  haciaZ(
    tornear(
      [
        [1.0, 0],
        [1.0, 0.5, 0.05],
        [1.12, 0.74, 0.1],
        [1.62, 0.78, 0.03],
        [1.62, 0.7],
        [1.86, 0.7],
        [1.86, 0.78, 0.03],
        [2.36, 0.74, 0.1],
        [2.52, 0.46, 0.05],
        [2.52, 0],
      ],
      72
    )
  ).translate(AX, AY, 0),
  // Orejas con las que se atornilla al motor
  caja([1.35, AX], [AY - 0.86, AY - 0.6], [1.3, 2.2], 0.06),
  caja([1.35, AX], [AY + 0.5, AY + 0.72], [2.0, 2.3], 0.06),
];
export const partesEmbobinado = () => [
  cilZ(0.735, [1.6, 1.88], [AX, AY], 0.01),
  // Rejillas de ventilación, sobre la orilla inclinada
  ...Array.from({ length: 12 }, (_, i) =>
    caja([-0.11, 0.11], [-0.05, 0.05], [-0.03, 0.03], 0.02)
      .rotateY(0.52)
      .translate(0.6, 0, 2.44)
      .rotateZ((i * Math.PI) / 6)
      .translate(AX, AY, 0)
  ),
];
/** De aquí sale el cable hacia la batería. */
export const BORNE_ALTERNADOR: Punto = [AX, AY + 0.35, 0.96];

// ---- Motor de arranque: mueve al motor desde el lado de la caja ----

export const partesArranque = () => [
  cilZ(0.5, [-2.5, -0.85], [2.12, 0.3], 0.08),
  cilZ(0.27, [-2.45, -1.25], [2.0, 1.04], 0.05),
  caja([1.5, 2.3], [-0.2, 0.9], [-2.62, -2.4], 0.05),
];
export const partesTapasArranque = () => [
  cilZ(0.52, [-1.12, -1.0], [2.12, 0.3], 0.02),
  cilZ(0.1, [-1.3, -1.1], [2.0, 1.12], 0.02),
];
export const BORNE_ARRANQUE: Punto = [2.0, 1.12, -1.1];

// ---- Aire: caja del filtro, ducto y múltiple de admisión ----

export const CAJA_AIRE = { x: [-2.9, -0.7], y: [2.45, 3.85], z: [-5.45, -3.55] } as const;
export const partesCajaAire = () => {
  const { x, y, z } = CAJA_AIRE;
  return [
    caja(x, [y[0], 3.2], z, 0.12),
    // Pata que la apoya en la caja de velocidades
    caja([-1.35, -0.75], [0.9, 2.5], [-4.75, -4.2], 0.08),
    caja([x[0] - 0.06, x[1] + 0.06], [3.14, 3.3], [z[0] - 0.06, z[1] + 0.06], 0.05),
  ];
};
export const partesTapaAire = () => {
  const { x, y, z } = CAJA_AIRE;
  return [
    caja(x, [3.28, y[1]], z, 0.16),
    ...[-2.3, -1.8, -1.3].map((c) =>
      caja([c - 0.09, c + 0.09], [y[1] - 0.05, y[1] + 0.06], [z[0] + 0.3, z[1] - 0.3], 0.04)
    ),
  ];
};
export const partesDucto = () => [
  ...manguera(
    [
      [-2.3, 3.5, -3.75],
      [-2.42, 3.45, -3.2],
      [-2.5, 3.2, -2.75],
      [-2.5, 3.1, -2.3],
    ],
    0.36
  ),
  ...[-3.35, -3.15, -2.95].map((z) =>
    haciaZ(anillo([0.3, 0.42], [z, z + 0.08])).translate(
      -2.4 - (z + 3.35) * 0.25,
      3.45 + (z + 3.35) * -0.35,
      0
    )
  ),
];
export const partesMultiple = () => [
  cilZ(0.52, [-2.0, 2.1], [-2.5, 3.1], 0.2),
  cilZ(0.46, [-2.35, -2.0], [-2.5, 3.1], 0.04),
  ...CILINDROS.flatMap((z) =>
    manguera(
      [
        [-1.4, 3.15, z],
        [-1.75, 3.2, z],
        [-2.4, 3.1, z],
      ],
      0.27
    )
  ),
];

// ---- Varilla para medir el aceite ----
export const partesVarilla = () => [
  barra([1.5, 0.75, -0.55], [1.86, 4.0, -0.55], 0.07),
  haciaZ(anillo([0.11, 0.21], [-0.05, 0.05], 0.03)).translate(1.88, 4.18, -0.55),
];

/** Salida de agua en la culata; de aquí sale la manguera de arriba. */
export const SALIDA_AGUA: Punto = [2.0, 3.42, -1.55];
export const ENTRADA_AGUA: Punto = [1.95, 1.15, 1.75];
export const partesAgua = () => [
  ...[SALIDA_AGUA, ENTRADA_AGUA].flatMap(([x, y, z]) => [
    anillo([0.17, 0.26], [x - 0.6, x], 0.03).translate(0, y, z),
    anillo([0.17, 0.3], [x - 0.14, x - 0.05], 0.03).translate(0, y, z),
    cilX(0.38, [x - 0.62, x - 0.34], [y, z], 0.05),
  ]),
];
/** Fondo oscuro de las bocas de agua, para cuando no llevan manguera. */
export const partesFondoAgua = () =>
  [SALIDA_AGUA, ENTRADA_AGUA].map(([x, y, z]) => cilX(0.18, [x - 0.5, x - 0.3], [y, z], 0));

// ---- Caja de velocidades, atornillada al otro extremo ----

export const DIFERENCIAL = [-2.05, -0.89] as const;
const perfilCaja: Esquina[] = [
  [-6.0, 0],
  [-6.0, 1.0, 0.1],
  [-5.85, 1.22, 0.1],
  [-4.1, 1.42, 0.1],
  [-3.5, 1.5, 0.2],
  [-2.95, 2.0, 0.12],
  [-2.8, 2.02],
  [-2.8, 2.18, 0.04],
  [-2.58, 2.18, 0.04],
  [-2.58, 0],
];
export const partesCaja = () => [
  haciaZ(tornear(perfilCaja, 96)),
  // Costillas
  ...Array.from({ length: 10 }, (_, i) =>
    caja([1.1, 1.46], [-0.06, 0.06], [-5.5, -3.7], 0.04).rotateZ((i * Math.PI) / 5)
  ),
  cilZ(1.12, [-4.75, -3.05], DIFERENCIAL, 0.16),
  cilZ(0.55, [-5.0, -2.8], DIFERENCIAL, 0.08),
];
export const partesTornillosCaja = () =>
  Array.from({ length: 12 }, (_, i) => {
    const t = ((i + 0.5) * Math.PI) / 6;
    return haciaZ(tornillo(0.1, 0.12))
      .rotateY(Math.PI)
      .translate(2.08 * Math.cos(t), 2.08 * Math.sin(t), -2.79);
  });
/** Palanca de cambios de la caja. */
export const partesSelector = () => [
  cilY(0.3, [1.2, 1.5], [-0.3, -4.7], 0.05),
  caja([-0.4, 0.75], [1.48, 1.6], [-4.8, -4.6], 0.05),
  cilY(0.09, [1.5, 1.72], [0.62, -4.7], 0.03),
];
