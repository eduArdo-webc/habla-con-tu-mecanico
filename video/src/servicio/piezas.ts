import { tornear } from "../frenos/formas.ts";
import { barraZ, caja, haciaY } from "../carro/piezas.ts";
import { lista } from "../carro/pinceles.ts";
import { PISO } from "./guion.ts";

// Lo que rodea al motor en la lección de servicio. Mismos ejes que el motor.

/** Poste que sostiene al motor por detrás. */
export const partesPoste = () => [
  caja([-3.5, -2.5], [PISO - 0.05, 1.7], [-0.7, 0.7], 0.12),
  caja([-3.4, -1.4], [0.7, 1.5], [-0.5, 0.5], 0.1),
];
export const poste = lista(() => [["oscuro", partesPoste()]]);

/** Charola redonda donde cae el aceite viejo. El origen es el centro de su fondo. */
export const CHAROLA = { radio: 2.05, alto: 0.62, fondo: 0.09 } as const;
export const partesCharola = () => {
  const { radio: r, alto, fondo } = CHAROLA;
  return [
    haciaY(
      tornear([
        [0, 0],
        [0, r - 0.22, 0.12],
        [alto - 0.08, r - 0.04],
        [alto - 0.08, r + 0.1, 0.04],
        [alto, r + 0.1, 0.04],
        [alto, r - 0.12, 0.04],
        [fondo, r - 0.3, 0.1],
        [fondo, 0],
      ])
    ),
  ];
};
export const charola = lista(() => [["cuerpo", partesCharola()]]);
/** Aceite de la charola: mide 1 de alto y 1 de radio, y se estira hasta su nivel. */
export const aceiteCharola = lista(() => [
  [
    "hule",
    [
      haciaY(
        tornear([
          [0, 0],
          [0, 1],
          [1, 1],
          [1, 0],
        ])
      ),
    ],
  ],
]);
/** Radio de la charola por dentro, a cierta altura. */
export const radioCharola = (altura: number) => {
  const { radio, alto, fondo } = CHAROLA;
  return radio - 0.305 + (0.18 * (altura - fondo)) / (alto - fondo);
};

// ---- Cabina del carro. Coordenadas del carro: X al frente, Y desde el piso ----

/** Rejillas del tablero por donde sale el aire: su lugar a lo ancho. */
export const REJILLAS = [-5.3, -1.05, 1.05, 5.3] as const;
export const REJILLA = { x: 4.86, y: 10.35 } as const;
/** Volante del lado del conductor, que en México es el izquierdo. */
export const VOLANTE = { en: [3.75, 10.1, -3.5], inclina: 0.42 } as const;
export const tablero = lista(() => [
  [
    "cuerpo",
    [
      barraZ(
        [
          [5.3, 8.7, 0.3],
          [4.9, 9.6, 0.4],
          [4.9, 10.9, 0.5],
          [6.2, 11.2, 0.6],
          [7.5, 10.75, 0.3],
          [7.3, 8.7, 0.3],
        ],
        [-6.7, 6.7],
        0.25
      ),
    ],
  ],
  [
    "oscuro",
    REJILLAS.map((z) =>
      caja([REJILLA.x, REJILLA.x + 0.3], [REJILLA.y - 0.36, REJILLA.y + 0.36], [z - 0.75, z + 0.75])
    ),
  ],
  [
    "detalle",
    REJILLAS.flatMap((z) =>
      [-0.18, 0, 0.18].map((y) =>
        caja(
          [REJILLA.x - 0.05, REJILLA.x + 0.1],
          [REJILLA.y + y - 0.035, REJILLA.y + y + 0.035],
          [z - 0.64, z + 0.64],
          0.03
        )
      )
    ),
  ],
]);
export const volante = lista(() => [
  [
    "oscuro",
    [
      // Aro, centro y dos brazos; gira alrededor de X
      tornear(
        Array.from({ length: 12 }, (_, i) => {
          const t = (i * Math.PI) / 6;
          return [0.13 * Math.cos(t), 1.55 + 0.13 * Math.sin(t)] as const;
        })
      ),
      caja([-0.12, 0.1], [-0.36, 0.36], [-0.5, 0.5], 0.1),
      caja([-0.06, 0.06], [-0.14, 0.14], [-1.5, 1.5], 0.05),
      caja([-0.06, 0.06], [-1.5, 0], [-0.14, 0.14], 0.05),
    ],
  ],
]);
/** Asiento de adelante, con el origen en el centro de su base. */
export const asiento = lista(() => [
  [
    "cuerpo",
    [
      caja([-1.9, 1.9], [0, 0.95], [-1.75, 1.75], 0.4),
      caja([-0.45, 0.45], [0, 4.4], [-1.65, 1.65], 0.42).rotateZ(0.2).translate(-1.7, 0.4, 0),
      caja([-0.32, 0.32], [0, 1.1], [-0.85, 0.85], 0.3).rotateZ(0.2).translate(-2.65, 4.95, 0),
    ],
  ],
]);
/** Filtro de cabina: va en la entrada de aire, detrás del tablero. */
export const FILTRO_CABINA = { en: [8.35, 10.05, 0], inclina: -0.55 } as const;
const MEDIDA_FILTRO = { x: 0.85, y: 0.22, z: 1.75 } as const;
export const filtroCabina = lista(() => {
  const { x, y, z } = MEDIDA_FILTRO;
  const pliegues = 13;
  const paso = (2 * (z - 0.14)) / pliegues;
  return [
    [
      "cuerpo",
      [
        ...[-1, 1].map((l) => caja([-x, x], [-y, y], l > 0 ? [z - 0.15, z] : [-z, 0.15 - z], 0.04)),
        ...[-1, 1].map((l) => caja(l > 0 ? [x - 0.15, x] : [-x, 0.15 - x], [-y, y], [-z, z], 0.04)),
      ],
    ],
    [
      "detalle",
      Array.from({ length: pliegues }, (_, i) => {
        const en = 0.14 - z + (i + 0.5) * paso;
        return caja([-x + 0.1, x - 0.1], [-y + 0.05, y - 0.05], [en - 0.055, en + 0.055], 0.03);
      }),
    ],
  ];
});
/** Por dónde camina el aire: entra bajo el parabrisas, cruza el filtro y sale por cada rejilla. */
export const CAMINOS_AIRE = REJILLAS.map((z, i) => {
  const junto = (i - 1.5) * 0.85;
  return [
    [11.2, 12.4, junto],
    [9.4, 11.5, junto],
    [FILTRO_CABINA.en[0], FILTRO_CABINA.en[1], junto],
    [7.1, 9.5, z * 0.45],
    [6.1, 9.9, z * 0.9],
    [REJILLA.x, REJILLA.y, z],
    [2.6, 10.9, z],
    [0.4, 11.5, z],
  ] as const;
});

// ---- Manual del dueño, abierto sobre la mesa. El lomo va a lo largo de Z ----

export const HOJA = { ancho: 3, fondo: 2.65 } as const;
const PASTA = 0.08;
export const LOMO = { derecha: 0.34, izquierda: 0.28 } as const;
/** Altura del lomo: así, cerrada, la mitad izquierda descansa justo sobre la derecha. */
export const PIVOTE = (LOMO.derecha + LOMO.izquierda) / 2;
const mitad = (lado: 1 | -1, alto: number) => {
  const { ancho, fondo } = HOJA;
  const x = (a: number, b: number) => (lado > 0 ? ([a, b] as const) : ([-b, -a] as const));
  return lista(() => [
    ["tapa", [caja(x(0.02, ancho + 0.12), [0, PASTA], [-fondo - 0.12, fondo + 0.12], 0.035)]],
    ["cuerpo", [caja(x(0.03, ancho), [PASTA - 0.02, alto], [-fondo, fondo], 0.03)]],
    [
      "detalle",
      // Orilla de las hojas
      [0.35, 0.65].map((k) =>
        caja(
          x(0.05, ancho + 0.006),
          [PASTA + (alto - PASTA) * k - 0.008, PASTA + (alto - PASTA) * k + 0.008],
          [-fondo - 0.006, fondo + 0.006],
          0.004
        )
      ),
    ],
  ]);
};
export const mitadDerecha = mitad(1, LOMO.derecha);
export const mitadIzquierda = mitad(-1, LOMO.izquierda);
