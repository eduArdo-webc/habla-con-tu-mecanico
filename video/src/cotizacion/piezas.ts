import { cilindro } from "../frenos/formas.ts";
import { bloque, parada } from "../objetos/formas.ts";

// ---- Calendario y sello de garantía, acostados sobre la hoja ----

/** Medalla de orilla ondulada, acostada en Y = 0. */
export const MEDALLA = { radio: 0.76, alto: 0.16 } as const;

export const partesMedalla = () => [
  parada([
    [0, 0],
    [0, MEDALLA.radio],
    [MEDALLA.alto, MEDALLA.radio, 0.04],
    [MEDALLA.alto, 0],
  ]),
  ...Array.from({ length: 16 }, (_, i) => {
    const t = (i * Math.PI) / 8;
    return parada([
      [0, 0],
      [0, 0.13],
      [MEDALLA.alto - 0.01, 0.13, 0.03],
      [MEDALLA.alto - 0.01, 0],
    ]).translate(Math.cos(t) * (MEDALLA.radio - 0.01), 0, Math.sin(t) * (MEDALLA.radio - 0.01));
  }),
];

/** Argollas del calendario. */
export const partesArgollas = () =>
  [-0.42, 0.42].map((x) => bloque(0.12, 0.14, 0.34, 0.05).translate(x, 0.2, -0.72));

// ---- Lugar del carro donde va el amortiguador ----

/** Hueco abierto por el frente: torre arriba, soporte abajo y la pared del fondo. */
export const HUECO = { ancho: 1.7, alto: 3.72, fondo: 1.3, techo: 3.34 } as const;

export const partesHueco = () => {
  const { ancho, alto, fondo, techo } = HUECO;
  return [
    bloque(ancho, alto, 0.2, 0.06).translate(0, alto / 2, -fondo / 2 + 0.1),
    bloque(ancho, alto - techo, fondo, 0.08).translate(0, (alto + techo) / 2, 0),
    bloque(ancho, 0.3, fondo, 0.06).translate(0, 0.15, 0),
  ];
};

// ---- Lupa ----

export const LUPA = { radio: 1.42, marco: 0.17, alto: 0.2, mango: 1.5 } as const;

/** Aro y mango de la lupa, acostada en Y = 0; el mango va hacia +X. */
export const partesLupa = () => {
  const { radio, marco, alto, mango } = LUPA;
  return [
    parada([
      [0, radio],
      [0, radio + marco, 0.05],
      [alto, radio + marco, 0.07],
      [alto, radio, 0.04],
    ]),
    cilindro(0.1, radio + marco - 0.06, radio + marco + 0.24, 0.02).translate(0, alto / 2, 0),
    cilindro(0.19, radio + marco + 0.2, radio + marco + 0.2 + mango, 0.08).translate(
      0,
      alto / 2 + 0.06,
      0
    ),
  ];
};

export const geometriaVidrio = () =>
  parada([
    [0.03, 0],
    [0.03, LUPA.radio + 0.02],
    [0.07, LUPA.radio + 0.02],
    [0.07, 0],
  ]);
