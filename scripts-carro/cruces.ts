/**
 * Busca si dos piezas se atraviesan: compara sus triángulos uno por uno. Para no comparar todos
 * contra todos, el espacio se parte en cubitos y solo se miran los que comparten cubito.
 */
import { Vector3, type BufferGeometry, type Matrix4 } from "three";

export type Punto = [number, number, number];
/** Triángulos sueltos: 9 números cada uno. */
export type Cuerpo = { nombre: string; t: Float64Array };

const CUBITO = 0.35;

export const cuerpo = (nombre: string, formas: readonly BufferGeometry[]): Cuerpo => {
  const t: number[] = [];
  for (const forma of formas) {
    const p = forma.getAttribute("position").array;
    const indice = forma.index?.array ?? Array.from({ length: p.length / 3 }, (_, i) => i);
    for (const i of indice) t.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  }
  return { nombre, t: Float64Array.from(t) };
};

/** La misma pieza en otro lugar. */
export const mover = ({ nombre, t }: Cuerpo, m: Matrix4): Cuerpo => {
  const v = new Vector3();
  const otra = new Float64Array(t.length);
  for (let i = 0; i < t.length; i += 3) v.fromArray(t, i).applyMatrix4(m).toArray(otra, i);
  return { nombre, t: otra };
};

/** Límites de un triángulo: mínimo y máximo de cada eje. */
const limites = (t: Float64Array, i: number, sale: Float64Array) => {
  for (let e = 0; e < 3; e++) {
    sale[e] = Math.min(t[i + e], t[i + 3 + e], t[i + 6 + e]);
    sale[e + 3] = Math.max(t[i + e], t[i + 3 + e], t[i + 6 + e]);
  }
};
const separados = (a: Float64Array, b: Float64Array) =>
  a[0] > b[3] || b[0] > a[3] || a[1] > b[4] || b[1] > a[4] || a[2] > b[5] || b[2] > a[5];

const enCubitos = (l: Float64Array, hacer: (clave: number) => void) => {
  const c = (v: number) => Math.floor(v / CUBITO) + 512;
  for (let i = c(l[0]); i <= c(l[3]); i++)
    for (let j = c(l[1]); j <= c(l[4]); j++)
      for (let k = c(l[2]); k <= c(l[5]); k++) hacer(i + 1024 * (j + 1024 * k));
};

type Mapa = { cubitos: Map<number, number[]>; todo: Float64Array };
const mapas = new WeakMap<Cuerpo, Mapa>();
const mapaDe = (c: Cuerpo) => {
  const hecho = mapas.get(c);
  if (hecho) return hecho;
  const cubitos = new Map<number, number[]>();
  const todo = Float64Array.from([1, 1, 1, -1, -1, -1].map((s) => s * Infinity));
  const l = new Float64Array(6);
  for (let i = 0; i < c.t.length; i += 9) {
    limites(c.t, i, l);
    for (let e = 0; e < 3; e++) {
      todo[e] = Math.min(todo[e], l[e]);
      todo[e + 3] = Math.max(todo[e + 3], l[e + 3]);
    }
    enCubitos(l, (clave) => {
      const lista = cubitos.get(clave);
      if (lista) lista.push(i);
      else cubitos.set(clave, [i]);
    });
  }
  const mapa = { cubitos, todo };
  mapas.set(c, mapa);
  return mapa;
};

/**
 * Lugar del segmento p-q donde atraviesa el triángulo `i` de `t`, de 0 a 1; NaN si no lo atraviesa.
 * `cara` recibe de qué lado entra.
 */
const atraviesa = (
  px: number,
  py: number,
  pz: number,
  dx: number,
  dy: number,
  dz: number,
  t: Float64Array,
  i: number,
  cara?: { signo: number }
) => {
  const [ax, ay, az] = [t[i], t[i + 1], t[i + 2]];
  const [ux, uy, uz] = [t[i + 3] - ax, t[i + 4] - ay, t[i + 5] - az];
  const [vx, vy, vz] = [t[i + 6] - ax, t[i + 7] - ay, t[i + 8] - az];
  const [hx, hy, hz] = [dy * vz - dz * vy, dz * vx - dx * vz, dx * vy - dy * vx];
  const a = ux * hx + uy * hy + uz * hz;
  if (Math.abs(a) < 1e-12) return NaN;
  const [sx, sy, sz] = [px - ax, py - ay, pz - az];
  const u = (sx * hx + sy * hy + sz * hz) / a;
  if (u < 0 || u > 1) return NaN;
  const [wx, wy, wz] = [sy * uz - sz * uy, sz * ux - sx * uz, sx * uy - sy * ux];
  const v = (dx * wx + dy * wy + dz * wz) / a;
  if (v < 0 || u + v > 1) return NaN;
  if (cara) cara.signo = Math.sign(a);
  return (vx * wx + vy * wy + vz * wz) / a;
};

/** Puntos en los que las superficies de dos piezas se atraviesan. */
export const cruces = (a: Cuerpo, b: Cuerpo): Punto[] => {
  const { cubitos, todo } = mapaDe(b);
  const puntos: Punto[] = [];
  const [la, lb] = [new Float64Array(6), new Float64Array(6)];
  const visto = new Int32Array(b.t.length / 9).fill(-1);
  const probar = (de: Float64Array, i: number, contra: Float64Array, j: number) => {
    for (let e = 0; e < 9; e += 3) {
      const o = (e + 3) % 9;
      const [x, y, z] = [de[i + e], de[i + e + 1], de[i + e + 2]];
      const [dx, dy, dz] = [de[i + o] - x, de[i + o + 1] - y, de[i + o + 2] - z];
      const f = atraviesa(x, y, z, dx, dy, dz, contra, j);
      if (f >= 0 && f <= 1) puntos.push([x + dx * f, y + dy * f, z + dz * f]);
    }
  };
  for (let i = 0; i < a.t.length; i += 9) {
    limites(a.t, i, la);
    if (separados(la, todo)) continue;
    enCubitos(la, (clave) => {
      for (const j of cubitos.get(clave) ?? []) {
        if (visto[j / 9] === i) continue;
        visto[j / 9] = i;
        limites(b.t, j, lb);
        if (separados(la, lb)) continue;
        probar(a.t, i, b.t, j);
        probar(b.t, j, a.t, i);
      }
    });
  }
  return puntos;
};

/** Si un punto quedó dentro de una pieza cerrada: cuenta las caras por las que sale un rayo. */
export const adentro = ([x, y, z]: Punto, c: Cuerpo) => {
  const cara = { signo: 0 };
  let vueltas = 0;
  for (let i = 0; i < c.t.length; i += 9)
    if (atraviesa(x, y, z, 0.317, 0.871, 0.373, c.t, i, cara) > 0) vueltas += cara.signo;
  return vueltas !== 0;
};

/** Límites de una lista de puntos, para decir en dónde está el problema. */
export const dondeEstan = (puntos: Punto[]) =>
  ["x", "y", "z"]
    .map((eje, e) => {
      const v = puntos.map((p) => p[e]);
      const [menor, mayor] = [
        v.reduce((a, b) => Math.min(a, b)),
        v.reduce((a, b) => Math.max(a, b)),
      ];
      return `${eje} ${menor.toFixed(2)}…${mayor.toFixed(2)}`;
    })
    .join(", ");
