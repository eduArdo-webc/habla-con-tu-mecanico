import { ExtrudeGeometry, Path, Shape, Vector2 } from "three";
import { barra, caja, cilY, cilZ, haciaZ, tornillo, type Punto, type Tramo } from "./basicas";
import { vueltas } from "./detalle";
import { suavizar, tornear } from "./formas";
import { lista } from "./pinceles";

// Lo que va atornillado al motor: banda, poleas, alternador y caja de velocidades. Mismos ejes.

// ---- Banda y poleas ----

export type Polea = { en: readonly [x: number, y: number]; radio: number };
export const POLEAS = {
  ciguenal: { en: [0, 0], radio: 0.95 },
  alternador: { en: [2.42, 2.72], radio: 0.4 },
  bomba: { en: [-0.4, 2.5], radio: 0.56 },
} as const satisfies Record<string, Polea>;
export type NombrePolea = keyof typeof POLEAS;
const EN_LA_BANDA: readonly Polea[] = [POLEAS.ciguenal, POLEAS.alternador, POLEAS.bomba];
const PLANO: Tramo = [2.98, 3.42];
/** Flecha que carga a cada polea: radio y dónde empieza, ya metida en su pieza. */
export const EJES = {
  ciguenal: { radio: 0.4, desde: 2.7 },
  bomba: { radio: 0.3, desde: 2.7 },
  alternador: { radio: 0.16, desde: 2.45 },
} as const;

/**
 * Contorno de una banda bien estirada alrededor de las poleas, a `extra` de su superficie.
 * `lados` dice en cuántos tramos se parte la vuelta completa de cada polea.
 */
export const vueltaDeBanda = (extra: number, lados: (radio: number) => number) => {
  const tangentes = EN_LA_BANDA.map((a, i) => {
    const b = EN_LA_BANDA[(i + 1) % EN_LA_BANDA.length];
    const [dx, dy] = [b.en[0] - a.en[0], b.en[1] - a.en[1]];
    const largo = Math.hypot(dx, dy);
    const c = (a.radio - b.radio) / largo;
    const s = Math.sqrt(1 - c * c);
    // Normal del tramo recto; las poleas van en sentido contrario al reloj
    return Math.atan2((dy / largo) * c - (dx / largo) * s, (dx / largo) * c + (dy / largo) * s);
  });
  return EN_LA_BANDA.flatMap(({ en, radio }, i) => {
    const entra = tangentes[(i + EN_LA_BANDA.length - 1) % EN_LA_BANDA.length];
    let sale = tangentes[i];
    while (sale < entra) sale += 2 * Math.PI;
    const n = Math.ceil(((sale - entra) * lados(radio)) / (2 * Math.PI)) + 1;
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = entra + ((sale - entra) * k) / n;
      return new Vector2(
        en[0] + (radio + extra) * Math.cos(t),
        en[1] + (radio + extra) * Math.sin(t)
      );
    });
  });
};

/** Lo que la banda se separa de la polea, para que sus lados rectos no se le metan. */
const HOLGURA_BANDA = 0.012;
const GROSOR_BANDA = 0.09;
const partesBanda = () => {
  const [desde, hasta] = [PLANO[0] + 0.07, PLANO[1] - 0.07];
  const lados = (radio: number) => vueltas(radio + GROSOR_BANDA);
  const forma = new Shape(vueltaDeBanda(HOLGURA_BANDA + GROSOR_BANDA, lados));
  forma.holes = [new Path(vueltaDeBanda(HOLGURA_BANDA, lados))];
  return [
    suavizar(
      new ExtrudeGeometry(forma, { depth: hasta - desde, steps: 1, bevelEnabled: false }).translate(
        0,
        0,
        desde
      )
    ),
  ];
};
export const banda = lista(() => [["hule", partesBanda()]]);
/** Una marca clara sobre la banda, para que se note que avanza. */
export const marcaBanda = lista(() => [
  ["detalle", [caja([-0.13, 0.13], [-0.03, 0.03], [PLANO[0] + 0.1, PLANO[1] - 0.1], 0.02)]],
]);

/** Una polea con su centro en el origen, para que pueda girar. La banda va entre sus dos cejas. */
const partesPolea = (nombre: NombrePolea) => {
  const { radio } = POLEAS[nombre];
  const [desde, hasta] = PLANO;
  const ceja = radio + 0.13;
  const cara = radio * 0.72;
  return [
    haciaZ(
      tornear([
        [desde, 0],
        [desde, ceja, 0.03],
        [desde + 0.06, ceja, 0.03],
        [desde + 0.06, radio],
        [hasta - 0.06, radio],
        [hasta - 0.06, ceja, 0.03],
        [hasta, ceja, 0.03],
        [hasta, cara, 0.03],
        [hasta - 0.16, cara - 0.04, 0.02],
        [hasta - 0.16, radio * 0.3],
        [hasta + 0.02, radio * 0.3, 0.02],
        [hasta + 0.02, 0],
      ])
    ),
    cilZ(EJES[nombre].radio, [EJES[nombre].desde, 3.0], [0, 0], 0.02),
  ];
};
/** Tornillo del centro y tres hoyos para que se note que gira. */
const partesCentro = (nombre: NombrePolea) => {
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
const polea = (nombre: NombrePolea) =>
  lista(() => [
    ["detalle", partesPolea(nombre)],
    ["hule", partesCentro(nombre)],
  ]);
export const poleas = {
  ciguenal: polea("ciguenal"),
  bomba: polea("bomba"),
  alternador: polea("alternador"),
};

// ---- Alternador ----

const [AX, AY] = POLEAS.alternador.en;
export const alternador = lista(() => [
  [
    "cuerpo",
    [
      haciaZ(
        tornear([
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
        ])
      ).translate(AX, AY, 0),
      // Orejas con las que se atornilla al motor
      caja([1.35, AX], [AY - 0.86, AY - 0.6], [1.3, 2.2], 0.06),
      caja([1.35, AX], [AY + 0.5, AY + 0.72], [2.0, 2.3], 0.06),
    ],
  ],
  [
    "oscuro",
    [
      cilZ(0.735, [1.6, 1.88], [AX, AY], 0.01),
      // Rejillas de ventilación, sobre la orilla inclinada
      ...Array.from({ length: 12 }, (_, i) =>
        caja([-0.11, 0.11], [-0.05, 0.05], [-0.03, 0.03], 0.02)
          .rotateY(0.52)
          .translate(0.6, 0, 2.44)
          .rotateZ((i * Math.PI) / 6)
          .translate(AX, AY, 0)
      ),
    ],
  ],
]);
/** De aquí sale el cable hacia la batería. */
export const BORNE_ALTERNADOR: Punto = [AX, AY + 0.35, 0.96];

// ---- Caja de velocidades, atornillada al otro extremo ----

export const DIFERENCIAL: Tramo = [-2.05, -0.89];
/** Hasta aquí llega la caja; un poco más y se asomaría por el hueco de la llanta. */
const FIN_CAJA = -5.45;
export const cajaVelocidades = lista(() => [
  [
    "cuerpo",
    [
      haciaZ(
        tornear([
          [FIN_CAJA, 0],
          [FIN_CAJA, 1.0, 0.1],
          [FIN_CAJA + 0.15, 1.22, 0.1],
          [-4.1, 1.42, 0.1],
          [-3.5, 1.5, 0.2],
          [-2.95, 2.0, 0.12],
          [-2.8, 2.02],
          [-2.8, 2.18, 0.04],
          [-2.58, 2.18, 0.04],
          [-2.58, 0],
        ])
      ),
      // Costillas
      ...Array.from({ length: 10 }, (_, i) =>
        caja([1.1, 1.46], [-0.06, 0.06], [FIN_CAJA + 0.35, -3.7], 0.04).rotateZ((i * Math.PI) / 5)
      ),
      cilZ(1.12, [-4.75, -3.05], DIFERENCIAL, 0.16),
      cilZ(0.55, [-5.0, -2.8], DIFERENCIAL, 0.08),
      // Pata en la que se apoya la caja del filtro de aire
      caja([-1.35, -0.75], [0.9, 2.5], [-4.75, -4.2], 0.08),
    ],
  ],
  [
    "detalle",
    Array.from({ length: 12 }, (_, i) => {
      const t = ((i + 0.5) * Math.PI) / 6;
      return haciaZ(tornillo(0.1, 0.12))
        .rotateY(Math.PI)
        .translate(2.08 * Math.cos(t), 2.08 * Math.sin(t), -2.79);
    }),
    // Palanca de cambios de la caja
    [
      cilY(0.3, [1.2, 1.5], [-0.3, -4.7], 0.05),
      caja([-0.4, 0.75], [1.48, 1.6], [-4.8, -4.6], 0.05),
      barra([0.62, 1.5, -4.7], [0.62, 1.72, -4.7], 0.09),
    ],
  ],
]);
