import { anillo, barra, caja, cilZ, haciaY, haciaZ, type Punto } from "./basicas";
import { tornear } from "./formas";
import { CORTE } from "./motor";
import { lista } from "./pinceles";
import { POLEAS, vueltaDeBanda, type NombrePolea } from "./vecinos";

/**
 * Lo que se mueve al encender el motor. Todo sale de un solo ángulo, el del cigüeñal: `angulo`
 * crece hacia adelante, en radianes, y con 0 el pistón de la orilla está arriba y el otro abajo.
 */
export const CODO = 0.45; // cuánto se sale cada codo del cigüeñal: la carrera es el doble
export const BIELA = 1.45; // de centro a centro de sus dos ojos
const RADIO_PERNO = 0.1;
const RADIO_CODO = 0.19;
/** Lo que se dejan libre la biela y la flecha que la atraviesa. */
const JUEGO = 0.012;

/** Cilindros del corte: hacia dónde apunta su codo con el cigüeñal en 0 (1 arriba, -1 abajo). */
const CILINDROS = CORTE.cilindros.map((z, i) => ({ z, codo: i === 0 ? -1 : 1 }));

// ---- Formas ----

/** Pistón hueco por abajo, con el origen en el perno que lo une a la biela. */
export const partesPiston = () => {
  const r = CORTE.radio - 0.03;
  return [
    haciaY(
      tornear([
        [-0.28, r, 0.02],
        [0.36, r, 0.04],
        [0.36, 0],
        [0.24, 0],
        [0.24, r - 0.11, 0.04],
        [-0.28, r - 0.11],
      ])
    ),
    cilZ(RADIO_PERNO, [-r + 0.03, r - 0.03], [0, 0], 0.02),
  ];
};
export const piston = lista(() => [
  ["cuerpo", partesPiston()],
  [
    "hule",
    [0.03, 0.14, 0.25].map((y) =>
      haciaY(anillo([CORTE.radio - 0.1, CORTE.radio - 0.015], [y, y + 0.045], 0.008))
    ),
  ],
]);

/** Biela que apunta hacia arriba, con el origen en el ojo que abraza al codo del cigüeñal. */
export const partesBiela = () => [
  haciaZ(anillo([RADIO_CODO + JUEGO, 0.3], [-0.14, 0.14], 0.03)),
  haciaZ(anillo([RADIO_PERNO + JUEGO, 0.19], [-0.12, 0.12], 0.02)).translate(0, BIELA, 0),
  barra([0, 0.24, 0], [0, BIELA - 0.14, 0], 0.13),
];
export const biela = lista(() => [["oscuro", partesBiela()]]);

/** Cigüeñal con sus dos codos, sobre su eje. No tiene flecha entre las caras de cada codo. */
export const partesCiguenal = () => {
  const [cara, medio] = [0.32, 0.08]; // lugar de cada cara a los lados del codo, y medio grosor
  const adentro = cara - medio + 0.02;
  const apoyos = [...CILINDROS]
    .sort((a, b) => a.z - b.z)
    .reduce<number[]>((lista, { z }) => [...lista, z - cara, z + cara], [-2.5])
    .concat(0.05);
  return [
    ...[0, 2, 4].map((i) => cilZ(0.24, [apoyos[i], apoyos[i + 1]], [0, 0], 0.02)),
    ...CILINDROS.flatMap(({ z, codo }) => [
      cilZ(RADIO_CODO, [z - adentro, z + adentro], [0, codo * CODO], 0),
      ...[-1, 1].map((lado) => {
        // De un lado carga el codo y del otro lleva el contrapeso
        const [punta, contrapeso] = [codo * (CODO + 0.24), -codo * (0.82 * CODO + 0.24)];
        const en = z + lado * cara;
        return caja(
          [-0.28, 0.28],
          [Math.min(punta, contrapeso), Math.max(punta, contrapeso)],
          [en - medio, en + medio],
          0.06
        );
      }),
    ]),
  ];
};
export const ciguenal = lista(() => [["detalle", partesCiguenal()]]);

// ---- Movimiento ----

/** Dónde va una pieza y cuánto gira alrededor de Z. */
export type Lugar = { en: Punto; giro: number };

/** Giro en Z del cigüeñal: el mismo que el de su polea. */
export const giroCiguenal = (angulo: number) => -angulo;

/** Lugar de los dos pistones y las dos bielas del corte, en el orden de CORTE.cilindros. */
export const mecanismo = (angulo: number) =>
  CILINDROS.map(({ z, codo }): { piston: Lugar; biela: Lugar } => {
    const x = codo * CODO * Math.sin(angulo);
    const y = codo * CODO * Math.cos(angulo);
    const lado = x - CORTE.x;
    return {
      piston: { en: [CORTE.x, y + Math.sqrt(BIELA ** 2 - lado ** 2), z], giro: 0 },
      biela: { en: [x, y, z], giro: Math.asin(lado / BIELA) },
    };
  });

/** Lo que avanza la banda con ese giro del cigüeñal. */
export const avanceBanda = (angulo: number) => angulo * POLEAS.ciguenal.radio;
/** Lugar y giro de una polea. Las chicas dan más vueltas que la del cigüeñal. */
export const lugarPolea = (nombre: NombrePolea, angulo: number): Lugar => {
  const { en, radio } = POLEAS[nombre];
  return { en: [en[0], en[1], 0], giro: -avanceBanda(angulo) / radio };
};

// Las marcas avanzan con la cara de adentro de la banda, que es la que no resbala, y se dibujan
// en la de afuera
const LADOS_CAMINO = () => 150;
const ADENTRO = vueltaDeBanda(0, LADOS_CAMINO);
const AFUERA = vueltaDeBanda(0.1, LADOS_CAMINO);
const TRAMOS = ADENTRO.map((p, i) => p.distanceTo(ADENTRO[(i + 1) % ADENTRO.length]));
const VUELTA_BANDA = TRAMOS.reduce((a, b) => a + b, 0);
export const MARCAS_BANDA = 7;
/** Lugar de cada marca de la banda. */
export const lugaresMarcas = (angulo: number) =>
  Array.from({ length: MARCAS_BANDA }, (_, marca): Lugar => {
    const vuelta = marca / MARCAS_BANDA - avanceBanda(angulo) / VUELTA_BANDA;
    let falta = (vuelta - Math.floor(vuelta)) * VUELTA_BANDA;
    let i = 0;
    while (i < TRAMOS.length - 1 && falta > TRAMOS[i]) falta -= TRAMOS[i++];
    const [a, b] = [AFUERA[i], AFUERA[(i + 1) % AFUERA.length]];
    const p = a.clone().lerp(b, Math.min(1, falta / TRAMOS[i]));
    return { en: [p.x, p.y, 0], giro: Math.atan2(b.y - a.y, b.x - a.x) };
  });
