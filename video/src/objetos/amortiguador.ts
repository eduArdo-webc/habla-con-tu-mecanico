import { Curve, TubeGeometry, Vector3 } from "three";
import { cilindro, tornear } from "../frenos/formas.ts";

/**
 * Amortiguador con su resorte, acostado sobre el eje X: la horquilla de abajo está en X = 0
 * y la base que lo sujeta al carro, del otro lado.
 */
export const AMORTIGUADOR = {
  largo: 2.32,
  /** Lo más lejos que llega del eje: la mitad de su grueso. */
  radio: 0.4,
  resorte: { desde: 0.88, hasta: 1.86, radio: 0.31, alambre: 0.055, vueltas: 5.5 },
} as const;

const {
  desde: ABAJO,
  hasta: ARRIBA,
  radio: RADIO,
  alambre: ALAMBRE,
  vueltas,
} = AMORTIGUADOR.resorte;

/** Resorte: las puntas dan casi una vuelta plana para apoyarse en sus platos. */
class Espiral extends Curve<Vector3> {
  constructor() {
    super();
  }

  getPoint(k: number, punto = new Vector3()) {
    const plana = 0.75 / vueltas;
    const u = Math.min(Math.max((k - plana) / (1 - 2 * plana), 0), 1);
    const suave = u * 0.6 + u * u * (3 - 2 * u) * 0.4;
    const x = ABAJO + ALAMBRE + (ARRIBA - ABAJO - 2 * ALAMBRE) * suave;
    const giro = k * vueltas * 2 * Math.PI;
    return punto.set(x, RADIO * Math.cos(giro), RADIO * Math.sin(giro));
  }
}

export const geometriaResorte = () => new TubeGeometry(new Espiral(), 360, ALAMBRE, 14);

/** Tubo con su plato de abajo y el ojo donde se atornilla. */
export const partesTubo = () => [
  cilindro(0.17, 0.2, 1.16, 0.03),
  tornear([
    [ABAJO - 0.07, 0],
    [ABAJO - 0.07, AMORTIGUADOR.radio, 0.03],
    [ABAJO, AMORTIGUADOR.radio, 0.03],
    [ABAJO, 0],
  ]),
];

/** Ojo de abajo: un aro atravesado. */
export const geometriaOjo = () =>
  tornear([
    [-0.13, 0.08, 0.015],
    [-0.13, 0.19, 0.03],
    [0.13, 0.19, 0.03],
    [0.13, 0.08, 0.015],
  ])
    .rotateY(Math.PI / 2)
    .translate(0.13, 0, 0);

export const geometriaVastago = () => cilindro(0.065, 1.1, ARRIBA + 0.02, 0.01);

/** Base de amortiguador: el plato de arriba con el perno que va al carro. */
export const partesBaseAmortiguador = () => [
  tornear([
    [ARRIBA, 0],
    [ARRIBA, AMORTIGUADOR.radio, 0.03],
    [ARRIBA + 0.1, AMORTIGUADOR.radio, 0.04],
    [ARRIBA + 0.2, 0.22, 0.05],
    [ARRIBA + 0.24, 0],
  ]),
  cilindro(0.06, ARRIBA + 0.15, AMORTIGUADOR.largo, 0.015),
];
