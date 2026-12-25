import { Path, Shape, SphereGeometry } from "three";
import { caja } from "../carro/piezas.ts";
import { lista, NATURAL } from "../carro/pinceles.ts";
import { contorno, type Esquina } from "../frenos/formas.ts";
import { extruirForma, parada } from "../objetos/formas.ts";
import type { Trazo } from "../objetos/trazos.ts";
import { COLOR } from "../tema.ts";

// Botes sin marca: la garrafa del aceite nuevo y los tres aditivos. Todos parados en y = 0.

/** Dibujo de una gota, en un cuadro de 100 × 100. */
export const GOTA: Trazo[] = [{ d: "M50 8C65 32 78 48 78 64A28 28 0 0 1 22 64C22 48 35 32 50 8Z" }];

const GRUESO = 0.48;
/** Centro de la boca, que queda de un lado. */
export const BOCA = [0.5, 2.8] as const;
const cuerpoGarrafa = () => {
  const forma = new Shape(
    contorno([
      [-1.08, 0, 0.2],
      [1.08, 0, 0.2],
      [1.08, 1.95, 0.28],
      [0.86, 2.42, 0.18],
      [-1.08, 2.42, 0.42],
    ])
  );
  const asa: Esquina[] = [
    [-0.8, 1.42, 0.12],
    [-0.8, 2.12, 0.2],
    [-0.16, 2.12, 0.14],
    [-0.34, 1.56, 0.16],
  ];
  forma.holes = [new Path(contorno(asa))];
  return extruirForma(forma, -GRUESO, GRUESO, 0.13);
};
export const garrafa = lista(() => [
  [
    "cuerpo",
    [
      cuerpoGarrafa(),
      parada([
        [2.3, 0],
        [2.3, 0.34],
        [2.5, 0.28, 0.04],
        [2.62, 0.25],
        [2.62, 0.31, 0.02],
        [2.68, 0.31, 0.02],
        [2.68, 0.25],
        [BOCA[1], 0.25, 0.02],
        [BOCA[1], 0.18, 0.02],
        [2.4, 0.18],
        [2.4, 0],
      ]).translate(BOCA[0], 0, 0),
    ],
  ],
  [
    "detalle",
    [-1, 1].map((l) =>
      caja([-0.76, 0.76], [0.3, 1.24], [l * GRUESO - 0.02, l * GRUESO + 0.02], 0.02)
    ),
  ],
]);
export const LUGAR_GOTA = [0, 0.77, GRUESO + 0.026] as const;
/** Tapa de rosca, con el origen en la boca. */
export const tapaGarrafa = lista(() => [
  [
    "tapa",
    [
      parada([
        [-0.1, 0],
        [-0.1, 0.35, 0.03],
        [0.2, 0.33, 0.07],
        [0.2, 0],
      ]),
    ],
  ],
]);
export const ACEITE_NUEVO = {
  ...NATURAL,
  cuerpo: COLOR.liquido,
  detalle: COLOR.cal,
  tapa: COLOR.principal,
};

// ---- Aditivos ----

type Esquinas = Parameters<typeof parada>[0];
const redondo = (perfil: Esquinas, etiqueta: readonly [number, number, number]) => {
  const [abajo, arriba, radio] = etiqueta;
  return {
    bote: [parada(perfil)],
    etiqueta: [
      parada([
        [abajo, radio - 0.05],
        [abajo, radio + 0.012],
        [arriba, radio + 0.012],
        [arriba, radio - 0.05],
      ]),
    ],
  };
};
const tapa = (abajo: number, radio: number, alto: number) =>
  parada([
    [abajo, 0],
    [abajo, radio, 0.03],
    [abajo + alto, radio * 0.94, 0.04],
    [abajo + alto, 0],
  ]);
const MODELOS = [
  // Botella alta
  {
    ...redondo(
      [
        [0, 0],
        [0, 0.42, 0.08],
        [1.35, 0.42, 0.2],
        [1.72, 0.16, 0.1],
        [1.9, 0.16],
        [1.9, 0],
      ],
      [0.28, 1.05, 0.42]
    ),
    tapa: [tapa(1.84, 0.2, 0.26)],
    color: "#A48FC0",
    medio: 0.45,
  },
  // Lata cuadrada
  {
    bote: [caja([-0.52, 0.52], [0, 1.5], [-0.3, 0.3], 0.08)],
    etiqueta: [caja([-0.44, 0.44], [0.25, 1.15], [0.28, 0.314], 0.01)],
    tapa: [tapa(1.48, 0.19, 0.24)],
    color: COLOR.bordeFuerte,
    medio: 0.52,
  },
  // Bote chaparro
  {
    ...redondo(
      [
        [0, 0],
        [0, 0.5, 0.08],
        [0.95, 0.5, 0.14],
        [1.3, 0.18, 0.08],
        [1.42, 0.18],
        [1.42, 0],
      ],
      [0.22, 0.78, 0.5]
    ),
    tapa: [tapa(1.38, 0.22, 0.24)],
    color: "#CDBBE2",
    medio: 0.52,
  },
];
/** Los tres aditivos: sus piezas, sus colores y la mitad de su ancho. */
export const ADITIVOS = MODELOS.map(({ bote, etiqueta, tapa: arriba, color, medio }) => ({
  trozos: lista(() => [
    ["cuerpo", bote],
    ["detalle", etiqueta],
    ["oscuro", arriba],
  ]),
  paleta: { ...NATURAL, cuerpo: color, detalle: COLOR.cal, oscuro: "#54426B" },
  medio,
}));

/** Gota suelta de aceite. */
export const gota = lista(() => [["hule", [new SphereGeometry(0.075, 20, 14).scale(1, 1.25, 1)]]]);
