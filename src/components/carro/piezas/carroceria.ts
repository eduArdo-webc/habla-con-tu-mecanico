import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { caja } from "./basicas";
import { DETALLE, vueltas } from "./detalle";
import { conEspejo, soldar, unir } from "./formas";
import { RUEDA } from "./medidas";
import { COLOR, unaVez } from "./pinceles";
import { corte, junta, lado, mallar, rampa, type Campo } from "./superficie";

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

const piel = unaVez(() => mallar(carroceria, MIN, MAX, DETALLE.piel));

/** Calcomanía: el pedazo de carrocería donde `zona` es negativa, apenas separado de ella. */
const calca = (zona: Campo, alto = 0.025) => {
  const p = piel().getAttribute("position").array;
  const n = piel().getAttribute("normal").array;
  const indice = piel().index!.array;
  const medidas = new Float32Array(p.length / 3);
  for (let i = 0; i < medidas.length; i++) medidas[i] = zona(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  const [puntos, normales]: [number[], number[]] = [[], []];
  type Vertice = { p: Vector3; n: Vector3 };
  const vertice = (k: number): Vertice => ({
    p: new Vector3().fromArray(p, k * 3),
    n: new Vector3().fromArray(n, k * 3),
  });
  for (let i = 0; i < indice.length; i += 3) {
    const tres = [indice[i], indice[i + 1], indice[i + 2]];
    if (tres.every((k) => medidas[k] >= 0)) continue;
    const queda = tres.flatMap((k, e) => {
      const otro = tres[(e + 1) % 3];
      const [d, w] = [medidas[k], medidas[otro]];
      const salen: Vertice[] = d < 0 ? [vertice(k)] : [];
      if (d < 0 !== w < 0) {
        const [a, b, f] = [vertice(k), vertice(otro), d / (d - w)];
        salen.push({ p: a.p.lerp(b.p, f), n: a.n.lerp(b.n, f).normalize() });
      }
      return salen;
    });
    for (let k = 2; k < queda.length; k++)
      for (const v of [queda[0], queda[k - 1], queda[k]]) {
        puntos.push(v.p.x + v.n.x * alto, v.p.y + v.n.y * alto, v.p.z + v.n.z * alto);
        normales.push(v.n.x, v.n.y, v.n.z);
      }
  }
  return soldar(puntos, normales);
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

const partesVidrios = () => [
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
const partesFaros = () => [calca((x, y, z) => Math.max(FARO(Math.abs(z), y), 14.6 - x))];
const partesCalaveras = () => [
  calca((x, y, z) =>
    Math.max(corte(corte(7.4 - y, y - 10.4, 0.5), 5.3 - Math.abs(z), 0.5), x + 13.1)
  ),
];
/** Parrilla y toma de aire de abajo. */
const partesParrilla = () => [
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
  for (let i = 0; i < 24; i++) {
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
  const cuantos = Math.ceil(total / DETALLE.tramo);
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
  return new TubeGeometry(curva, cuantos, RAYA, 5);
};

/** Rayas de puertas, cofre y cajuela. */
const partesRayas = () => [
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
const partesEspejos = () => {
  const lados = vueltas(0.85);
  const espejo = new SphereGeometry(1, lados, lados / 2)
    .scale(0.5, 0.62, 0.85)
    .translate(5.7, 11.68, 8.25);
  const brazo = caja([5.5, 6], [11.15, 11.55], [7.1, 8.4], 0.16);
  const manija = (x: number) => {
    const { y, z } = deCostado([x, 9.6]);
    return caja([x - 0.65, x + 0.65], [y - 0.12, y + 0.12], [z - 0.17, z + 0.17], 0.1);
  };
  return [conEspejo(unir(espejo, brazo, manija(-0.7), manija(-6.9)))];
};

const GRUESO = 0.13;
/** La misma forma, un poco más grande: por detrás del carro transparente solo asoma su orilla. */
const inflar = (g: BufferGeometry) => {
  const p = g.getAttribute("position").array;
  const n = g.getAttribute("normal").array;
  const grande = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) grande[i] = p[i] + n[i] * GRUESO;
  // Se pinta de un solo color: no necesita normales
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(grande, 3))
    .setIndex(g.index);
};

/** Cada parte de la carrocería se hace la primera vez que se pide. Van en ejes del carro. */
export const CARROCERIA = {
  cuerpo: piel,
  vidrios: unaVez(() => unir(...partesVidrios())),
  faros: unaVez(() => unir(...partesFaros())),
  parrilla: unaVez(() => unir(...partesParrilla())),
  calaveras: unaVez(() => unir(...partesCalaveras())),
  rayas: unaVez(() => unir(...partesRayas())),
  espejos: unaVez(() => unir(...partesEspejos())),
  /** Solo para el carro transparente; se dibuja por su cara de atrás. */
  contorno: unaVez(() => inflar(mallar(carroceria, MIN, MAX, DETALLE.contorno))),
} as const;
export type ParteCarroceria = keyof typeof CARROCERIA;

/** Color y aspereza de cada parte con el carro pintado. */
export const PINTURA: Record<
  Exclude<ParteCarroceria, "contorno">,
  { color: string; aspereza?: number }
> = {
  cuerpo: { color: COLOR.corte, aspereza: 0.42 },
  vidrios: { color: COLOR.principalFuerte, aspereza: 0.25 },
  faros: { color: COLOR.blanco, aspereza: 0.3 },
  parrilla: { color: COLOR.principalFuerte },
  calaveras: { color: COLOR.liquido },
  rayas: { color: COLOR.liquido },
  espejos: { color: COLOR.corte, aspereza: 0.42 },
};
