import { ExtrudeGeometry, Path, Shape, ShapeGeometry, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { contorno, extruir, suavizar, tornear, type Esquina } from "../frenos/formas.ts";

/**
 * Tablero de instrumentos: la carátula está en el plano XY y mira hacia +Z.
 * Dos relojes arriba, con un copete que sigue su curva, y los testigos abajo.
 */
export const TABLERO = {
  reloj: { x: 1.4, y: 0.74, radio: 1.1 },
  /** Radio del copete alrededor de cada reloj y curva del valle que los une. */
  copete: 1.38,
  valle: 0.95,
  abajo: -2,
  fondo: 0.95,
  visera: 0.46,
  testigo: { y: -1.24, medida: 1.14, paso: 1.31 },
} as const;

const GRUESO = 0.13; // de la visera

const arco = (centro: Vector2, radio: number, de: number, a: number, pasos: number): Esquina[] =>
  Array.from({ length: pasos + 1 }, (_, i) => {
    const t = de + ((a - de) * i) / pasos;
    return [centro.x + radio * Math.cos(t), centro.y + radio * Math.sin(t)];
  });

/** Contorno de la carátula; `extra` lo agranda parejo. */
const silueta = (extra = 0) => {
  const { reloj, copete, valle, abajo } = TABLERO;
  const radio = copete + extra;
  const curva = valle - extra;
  const lado = reloj.x + radio;
  const centro = new Vector2(reloj.x, reloj.y);
  const altoValle = reloj.y + Math.sqrt((radio + curva) ** 2 - reloj.x ** 2);
  const angulo = Math.atan2(altoValle - reloj.y, -reloj.x); // donde el copete se junta con el valle
  const derecha = arco(centro, radio, 0, angulo, 40);
  const union = arco(new Vector2(0, altoValle), curva, angulo - Math.PI, -angulo, 20).slice(1, -1);
  const izquierda = derecha.map(([x, y]): Esquina => [-x, y]).reverse();
  const esquina = 0.42 + extra;
  return contorno(
    [
      [-lado, abajo - extra, esquina],
      [lado, abajo - extra, esquina],
      ...derecha,
      ...union,
      ...izquierda,
    ],
    10
  );
};

/** Caja de atrás: lo que se ve de lado. */
export const geometriaCaja = () => suavizar(extruir(silueta(GRUESO), -TABLERO.fondo, -0.02, 0.07));

/** Carátula plana donde van los relojes y los testigos. */
export const geometriaCaratula = () => new ShapeGeometry(new Shape(silueta(0.02)));

/** Visera: rodea la carátula y arriba sale más, para que no le pegue el sol. */
export const geometriaVisera = () => {
  const forma = new Shape(silueta(GRUESO));
  forma.holes = [new Path(silueta().reverse())];
  const bisel = 0.045;
  const geometria = new ExtrudeGeometry(forma, {
    depth: 1,
    bevelThickness: bisel,
    bevelSize: bisel,
    bevelOffset: -bisel,
    bevelSegments: 5,
  });
  const arriba = TABLERO.reloj.y + TABLERO.copete;
  const p = geometria.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    if (z < 0.5) {
      p.setZ(i, -0.08);
      continue;
    }
    const k = (p.getY(i) - TABLERO.abajo) / (arriba - TABLERO.abajo);
    p.setZ(i, z - 1 - bisel + 0.12 + (TABLERO.visera - 0.12) * k);
  }
  return suavizar(geometria);
};

// ---- Relojes: su centro está en el origen ----

const { radio: RADIO } = TABLERO.reloj;

/** Aro que rodea al reloj. */
export const geometriaAro = () =>
  tornear([
    [0, RADIO - 0.11],
    [0.07, RADIO - 0.11, 0.02],
    [0.13, RADIO - 0.06, 0.03],
    [0.13, RADIO, 0.04],
    [0, RADIO],
  ]).rotateY(-Math.PI / 2);

export const geometriaFondoReloj = () =>
  tornear([
    [0, 0],
    [0.03, 0],
    [0.03, RADIO - 0.09],
    [0, RADIO - 0.09],
  ]).rotateY(-Math.PI / 2);

/** La escala da 240°: empieza abajo a la izquierda y termina abajo a la derecha. */
const INICIO = (210 * Math.PI) / 180;
const VUELTA = (240 * Math.PI) / 180;

/** Ángulo de la aguja o de una raya; `k` va de 0 a 1. */
export const anguloReloj = (k: number) => INICIO - VUELTA * k;

/** Rayas de la escala: una larga y luego una corta. */
export const partesEscala = (largas: number) => {
  const total = (largas - 1) * 2;
  return Array.from({ length: total + 1 }, (_, i) => {
    const larga = i % 2 === 0;
    const [largo, ancho] = larga ? [0.21, 0.066] : [0.11, 0.042];
    return new RoundedBoxGeometry(largo, ancho, 0.03, 3, 0.014)
      .translate(RADIO - 0.17 - largo / 2, 0, 0.04)
      .rotateZ(anguloReloj(i / total));
  });
};

/** Aguja que apunta hacia +X. */
export const partesAguja = () => [
  extruir(
    contorno([
      [-0.08, -0.06, 0.02],
      [0.76, -0.022, 0.015],
      [0.76, 0.022, 0.015],
      [-0.08, 0.06, 0.02],
    ]),
    0.09,
    0.13,
    0.012
  ),
];

export const geometriaPivote = () =>
  tornear([
    [0.03, 0],
    [0.03, 0.15],
    [0.19, 0.15, 0.04],
    [0.19, 0],
  ]).rotateY(-Math.PI / 2);

/** Ventana de un testigo, casi al ras de la carátula. */
export const geometriaVentana = () => {
  const m = TABLERO.testigo.medida / 2;
  return suavizar(
    extruir(
      contorno([
        [-m, -m, 0.2],
        [m, -m, 0.2],
        [m, m, 0.2],
        [-m, m, 0.2],
      ]),
      -0.02,
      0.03,
      0.012
    )
  );
};
