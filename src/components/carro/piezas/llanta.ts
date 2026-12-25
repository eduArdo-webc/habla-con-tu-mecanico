import { ExtrudeGeometry, Path, Shape, Vector2 } from "three";
import { caja, haciaZ } from "./basicas";
import { vueltas } from "./detalle";
import { contorno, extruir, suavizar, tornear, type Esquina } from "./formas";
import { LLANTA, RUEDA } from "./medidas";
import { lista } from "./pinceles";

// La llanta de la lección de frenos, más ligera porque en el carro se dibujan cuatro.

const vuelta = 2 * Math.PI;
const circulo = (radio: number) => {
  const lados = vueltas(radio);
  return Array.from(
    { length: lados },
    (_, i) =>
      new Vector2(radio * Math.cos((i * vuelta) / lados), radio * Math.sin((i * vuelta) / lados))
  );
};

const partesHule = () => {
  const { centro: c, radio, tacos } = LLANTA;
  const media: Esquina[] = [
    [0.84, 2.04, 0.03],
    [1.025, 2.42, 0.25],
    [1.025, 2.96, 0.2],
    [0.93, 3.2, 0.12],
  ];
  const costilla = (de: number, a: number) =>
    tornear([
      [c + de, 3.1],
      [c + de, radio, 0.03],
      [c + a, radio, 0.03],
      [c + a, 3.1],
    ]);
  const taco = (lado: 1 | -1, i: number) => {
    const x = c + lado * 0.73;
    return caja([x - 0.28, x + 0.28], [radio - 0.36, radio], [-0.25, 0.25], 0.04).rotateX(
      (i * vuelta) / tacos
    );
  };
  return [
    tornear([
      ...media.map(([x, r, e]): Esquina => [c + x, r, e]),
      ...media.map(([x, r, e]): Esquina => [c - x, r, e]).reverse(),
    ]),
    costilla(0.07, 0.36),
    costilla(-0.36, -0.07),
    ...Array.from({ length: tacos }, (_, i) => [taco(1, i), taco(-1, i)]).flat(),
  ];
};

/** Rin: aro, 5 rayos y un plato con agujeros para los birlos y la maza. */
const partesRin = () => {
  const { centro: c, rin } = LLANTA;
  const aro = tornear([
    [c - 0.94, rin.interior, 0.03],
    [c + 0.94, rin.interior, 0.03],
    [c + 0.94, 2.12, 0.035],
    [c + 0.86, 2.12, 0.035],
    [c + 0.86, 2.03],
    [c - 0.86, 2.03],
    [c - 0.86, 2.12, 0.035],
    [c - 0.94, 2.12, 0.035],
  ]);
  const rayo = suavizar(
    extruir(
      contorno([
        [rin.apoyo + 0.04, 0.7],
        [rin.apoyo + 0.04, 0.78, 0.03],
        [0.7, 0.98, 0.15],
        [0.98, rin.interior + 0.04],
        [1.27, rin.interior + 0.04],
        [0.93, 1.05, 0.5],
        [rin.apoyo + rin.plato, 0.72],
      ]),
      -0.29,
      0.29,
      0.06
    ).rotateX(Math.PI / 2)
  );
  const plato = new Shape(circulo(0.84));
  plato.holes = [
    new Path(circulo(rin.hoyoMaza)),
    ...Array.from({ length: 5 }, (_, i) => {
      const t = (i * vuelta) / 5;
      const centro = new Vector2(-rin.birlos * Math.cos(t), rin.birlos * Math.sin(t));
      return new Path(circulo(rin.hoyoBirlo).map((p) => p.add(centro)));
    }),
  ];
  const disco = new ExtrudeGeometry(plato, {
    depth: rin.plato - 0.04,
    steps: 1,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelOffset: -0.02,
    bevelSegments: 1,
  }).translate(0, 0, rin.apoyo + 0.02);
  return [
    aro,
    suavizar(disco.rotateY(Math.PI / 2)),
    ...Array.from({ length: 5 }, (_, i) => rayo.clone().rotateX(((i + 0.5) * vuelta) / 5)),
  ];
};

/** Hule y rin de una llanta, con su centro en el origen y el eje a lo largo de Z. */
export const hule = lista(() => [["hule", partesHule().map((g) => haciaZ(g))]]);
export const rin = lista(() => [["detalle", partesRin().map((g) => haciaZ(g))]]);

/**
 * Lugar de las cuatro llantas en el carro. Las de `espejo: -1` van reflejadas (escala -1 en Z).
 * Para rodar hacia adelante giran en Z con ángulo negativo.
 */
export const LUGARES_LLANTAS = ([1, -1] as const).flatMap((espejo) =>
  [RUEDA.adelante, RUEDA.atras].map((x) => ({
    en: [x, RUEDA.altura, espejo * RUEDA.lado] as const,
    espejo,
  }))
);
