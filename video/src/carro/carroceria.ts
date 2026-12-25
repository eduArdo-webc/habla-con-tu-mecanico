import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { unir } from "../frenos/formas.ts";
import { RUEDA } from "./medidas.ts";
import { conEspejo, corte, junta, lado, mallar, rampa, type Campo } from "./superficie.ts";

// Hatchback chico, sin marca: dos volúmenes suaves (cuerpo y cabina) con los huecos de las llantas.

const cofre = lado([18, 8.75], [7, 10.95]);
const cintura = lado([7, 10.8], [-14, 11.35]);
const barbilla = lado([17, 1.9], [19, 3.7]);
const cola = lado([-14.4, 3.6], [-12.8, 1.9]);

const enRueda = (x: number, y: number) =>
  Math.min(
    Math.hypot(x - RUEDA.adelante, y - RUEDA.altura),
    Math.hypot(x - RUEDA.atras, y - RUEDA.altura)
  );

/** Medio ancho del cuerpo: panza suave, hombro marcado y salpicaderas un poco salidas. */
const medioAncho = (x: number, y: number) =>
  8.32 -
  0.018 * (y - 6) ** 2 -
  0.2 * rampa(7.9, 9.5, y) +
  0.2 * Math.exp(-(((enRueda(x, y) - 3.9) / 0.8) ** 2));

const cuerpo: Campo = (x, y, z) => {
  const zz = z * z;
  let d = corte(cofre(x, y) + 0.011 * zz, cintura(x, y) + 0.004 * zz, 1);
  d = corte(d, x - 18.9 + 0.03 * zz + 0.05 * (y - 5.5) ** 2 * rampa(5, 9, y), 1.7);
  d = corte(d, -x - 14.5 + 0.014 * zz + 0.026 * (y - 6) ** 2, 1.8);
  d = corte(d, 1.9 - y, 0.9);
  d = corte(d, barbilla(x, y) + 0.02 * zz, 0.8);
  d = corte(d, cola(x, y), 0.8);
  return corte(d, Math.abs(z) - medioAncho(x, y), 1.3);
};

const ancho = (y: number) => 7.75 - 0.33 * (y - 10.8);
const parabrisas = lado([8.9, 10.8], [3, 15.3]);
const medallon = lado([-9.6, 15.3], [-12.9, 10.9]);
const cabina: Campo = (x, y, z) => {
  const zz = z * z;
  let d = corte(parabrisas(x, y) + 0.022 * zz, y - 15.35 + 0.006 * (x + 2) ** 2 + 0.012 * zz, 1.3);
  d = corte(d, medallon(x, y) + 0.014 * zz, 1.3);
  d = corte(d, 9 - y, 0.3);
  return corte(d, (Math.abs(z) - ancho(y)) * 0.95, 1.1);
};

export const carroceria: Campo = (x, y, z) => {
  const llena = junta(cuerpo(x, y, z), cabina(x, y, z), 0.5);
  if (y > 8.5) return llena;
  return corte(llena, -corte(enRueda(x, y) - 3.92, 4.7 - Math.abs(z), 0.6), 0.45);
};

const MIN = [-15.4, 1.5, -9] as const;
const MAX = [19.6, 16, 9] as const;

export const geometriaCarroceria = () => mallar(carroceria, MIN, MAX, 0.2, true);

let piel: BufferGeometry | undefined;
const laPiel = () => (piel ??= geometriaCarroceria());

/** Calcomanía: el pedazo de carrocería donde `zona` es negativa, apenas separado de ella. */
const calca = (zona: Campo, alto = 0.025) => {
  const p = laPiel().getAttribute("position");
  const n = laPiel().getAttribute("normal");
  const [puntos, normales]: [number[], number[]] = [[], []];
  for (let i = 0; i < p.count; i += 3) {
    const vertices = [i, i + 1, i + 2].map((k) => ({
      d: zona(p.getX(k), p.getY(k), p.getZ(k)),
      p: new Vector3().fromBufferAttribute(p, k),
      n: new Vector3().fromBufferAttribute(n, k),
    }));
    if (vertices.every(({ d }) => d >= 0)) continue;
    const queda = vertices.flatMap((v, k) => {
      const w = vertices[(k + 1) % 3];
      const lista = v.d < 0 ? [v] : [];
      if (v.d < 0 !== w.d < 0) {
        const f = v.d / (v.d - w.d);
        lista.push({ d: 0, p: v.p.clone().lerp(w.p, f), n: v.n.clone().lerp(w.n, f).normalize() });
      }
      return lista;
    });
    for (let k = 2; k < queda.length; k++)
      for (const v of [queda[0], queda[k - 1], queda[k]]) {
        puntos.push(...v.p.clone().addScaledVector(v.n, alto).toArray());
        normales.push(...v.n.toArray());
      }
  }
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(puntos, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
};

/** Polígono convexo con esquinas redondas; los puntos van en sentido contrario al reloj. */
const zonaPlana = (puntos: readonly (readonly [number, number])[], redondo: number) => {
  const lados = puntos.map((p, i) => lado(p, puntos[(i + 1) % puntos.length]));
  return (u: number, v: number) =>
    lados.reduce((d, medir) => corte(d, medir(u, v), redondo), -Infinity);
};

const VENTANA_DELANTERA = zonaPlana(
  [
    [-1.55, 11.4],
    [6.75, 11.25],
    [2.3, 14.55],
    [-1.55, 14.6],
  ],
  0.8
);
const VENTANA_TRASERA = zonaPlana(
  [
    [-10.5, 11.62],
    [-2.3, 11.42],
    [-2.3, 14.6],
    [-8.3, 14.42],
  ],
  0.9
);
const deLado = (z: number) => 5.4 - Math.abs(z);

export const partesVidrios = () => [
  calca((x, y, z) => Math.max(VENTANA_DELANTERA(x, y), deLado(z))),
  calca((x, y, z) => Math.max(VENTANA_TRASERA(x, y), deLado(z))),
  // Parabrisas y medallón
  calca((x, y, z) =>
    Math.max(corte(corte(11.3 - y, y - 14.7, 0.6), Math.abs(z) - ancho(y) + 0.95, 1.1), 2 - x)
  ),
  calca((x, y, z) =>
    Math.max(corte(corte(11.9 - y, y - 14.5, 0.6), Math.abs(z) - ancho(y) + 1.1, 1.1), x + 8)
  ),
];

const FARO = zonaPlana(
  [
    [4.3, 6.8],
    [8.6, 7.1],
    [8.6, 8.35],
    [5, 8.05],
  ],
  0.7
);
export const partesFaros = () => [calca((x, y, z) => Math.max(FARO(Math.abs(z), y), 14.6 - x))];
export const partesCalaveras = () => [
  calca((x, y, z) =>
    Math.max(corte(corte(7.4 - y, y - 10.4, 0.5), 5.3 - Math.abs(z), 0.5), x + 13.1)
  ),
];
/** Parrilla y toma de aire de abajo. */
export const partesParrilla = () => [
  calca((x, y, z) =>
    Math.max(corte(corte(6.8 - y, y - 7.45, 0.5), Math.abs(z) - 3.4, 0.6), 15 - x)
  ),
  calca((x, y, z) =>
    Math.max(corte(corte(3.4 - y, y - 4.9, 0.6), Math.abs(z) - 5 + 0.5 * (y - 3.4), 0.8), 15 - x)
  ),
];

/** Punto de la piel del carro que está sobre (x, y) de costado, o sobre (x, z) desde arriba. */
const buscar = (medir: (t: number) => number, afuera: number, adentro: number) => {
  let [a, b] = [afuera, adentro];
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (medir(m) > 0) a = m;
    else b = m;
  }
  return a;
};
const deCostado = ([x, y]: readonly [number, number]) =>
  new Vector3(
    x,
    y,
    buscar((z) => carroceria(x, y, z), 9.5, 5)
  );
const deArriba = ([x, z]: readonly [number, number]) =>
  new Vector3(
    x,
    buscar((y) => carroceria(x, y, z), 12, 5),
    z
  );

const RAYA = 0.055;
/** Raya delgada que sigue la carrocería; las esquinas van redondeadas. */
const raya = (
  puntos: readonly (readonly [number, number])[],
  poner: (p: readonly [number, number]) => Vector3
) => {
  const camino: [number, number][] = [];
  puntos.forEach((p, i) => {
    const [antes, luego] = [puntos[i - 1], puntos[i + 1]];
    if (!antes || !luego) return camino.push([p[0], p[1]]);
    const hacia = (q: readonly [number, number]) => {
      const largo = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const r = Math.min(0.6, largo / 2.2) / largo;
      return [p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r] as const;
    };
    const [a, b] = [hacia(antes), hacia(luego)];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const mezcla = (e: 0 | 1) => (1 - t) ** 2 * a[e] + 2 * t * (1 - t) * p[e] + t * t * b[e];
      camino.push([mezcla(0), mezcla(1)]);
    }
    return 0;
  });
  // Puntos parejos a lo largo del camino, cada uno puesto sobre la piel
  const largos = camino.map((p, i) =>
    i ? Math.hypot(p[0] - camino[i - 1][0], p[1] - camino[i - 1][1]) : 0
  );
  const total = largos.reduce((s, l) => s + l, 0);
  const cuantos = Math.ceil(total / 0.22);
  let [tramo, recorrido] = [1, 0];
  const sobre = Array.from({ length: cuantos + 1 }, (_, i) => {
    const meta = (total * i) / cuantos;
    while (tramo < camino.length - 1 && recorrido + largos[tramo] < meta)
      recorrido += largos[tramo++];
    const f = Math.min(1, (meta - recorrido) / largos[tramo]);
    const [a, b] = [camino[tramo - 1], camino[tramo]];
    return poner([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  });
  const curva = new CatmullRomCurve3(sobre);
  return new TubeGeometry(curva, cuantos * 2, RAYA, 6);
};

/** Rayas de puertas, cofre y cajuela. */
export const partesRayas = () => [
  conEspejo(
    unir(
      raya(
        [
          [6.2, 10.9],
          [6.2, 5.6],
          [5.4, 3.1],
          [-1.9, 3.1],
          [-1.9, 11.2],
        ],
        deCostado
      ),
      raya(
        [
          [-1.9, 3.1],
          [-4.7, 3.1],
          [-5, 5.4],
          [-8.3, 8.5],
          [-8.6, 11.3],
        ],
        deCostado
      ),
      raya(
        [
          [8.6, 6.7],
          [15.6, 5.9],
          [17.1, 4.2],
          [17.5, 0],
        ],
        deArriba
      )
    )
  ),
];

/** Espejos y manijas. */
export const partesEspejos = () => {
  const espejo = new SphereGeometry(1, 32, 20).scale(0.5, 0.62, 0.85).translate(5.7, 11.68, 8.25);
  const brazo = new RoundedBoxGeometry(0.5, 0.4, 1.3, 4, 0.16).translate(5.75, 11.35, 7.75);
  const manija = (x: number) => {
    const { y, z } = deCostado([x, 9.6]);
    return new RoundedBoxGeometry(1.3, 0.24, 0.34, 4, 0.1).translate(x, y, z);
  };
  return [conEspejo(unir(espejo, brazo, manija(-0.7), manija(-6.9)))];
};

// ---- Cofre aparte, para abrirlo ----

const BISAGRA_X = 8.6;
const FORMA_COFRE = zonaPlana(
  [
    [BISAGRA_X, -1],
    [17.5, -1],
    [17.5, 0],
    [17.1, 4.2],
    [15.6, 5.9],
    [BISAGRA_X, 6.7],
  ],
  0.4
);
const cofreDesdeArriba: Campo = (x, y, z) =>
  Math.max(FORMA_COFRE(x, Math.abs(z)), x < BISAGRA_X + 1 ? 9.5 - y : 7.4 - y);
/** Donde gira el cofre al abrirse. */
export const BISAGRA = [BISAGRA_X, deArriba([BISAGRA_X, 0]).y, 0] as const;
export const geometriaSinCofre = () => calca((x, y, z) => -cofreDesdeArriba(x, y, z), 0);
/** El cofre y su orilla, con la bisagra en el origen. */
export const geometriaCofre = () =>
  calca(cofreDesdeArriba, 0).translate(-BISAGRA[0], -BISAGRA[1], 0);
