/**
 * Busca si dos piezas se atraviesan: compara sus triángulos uno por uno. Para no comparar todos
 * contra todos, el espacio se parte en cubitos y solo se miran los que comparten cubito.
 */
import { Matrix4, Vector3, type BufferGeometry } from "three";

type Punto = [number, number, number];
type Triangulo = [Punto, Punto, Punto];
export type Cuerpo = { nombre: string; triangulos: Triangulo[] };

const CUBITO = 0.35;

export const cuerpo = (nombre: string, partes: BufferGeometry[], mover = new Matrix4()): Cuerpo => {
  const triangulos: Triangulo[] = [];
  const v = new Vector3();
  for (const parte of partes) {
    const suelta = parte.index ? parte.toNonIndexed() : parte;
    const p = suelta.getAttribute("position");
    for (let i = 0; i < p.count; i += 3)
      triangulos.push(
        [0, 1, 2].map((k) =>
          v
            .fromBufferAttribute(p, i + k)
            .applyMatrix4(mover)
            .toArray()
        ) as Triangulo
      );
  }
  return { nombre, triangulos };
};

/** La misma pieza en otro lugar. */
export const mover = ({ nombre, triangulos }: Cuerpo, m: Matrix4): Cuerpo => {
  const v = new Vector3();
  return {
    nombre,
    triangulos: triangulos.map(
      (t) =>
        t.map((p) =>
          v
            .set(...p)
            .applyMatrix4(m)
            .toArray()
        ) as Triangulo
    ),
  };
};

const caja = (t: Triangulo) =>
  [0, 1, 2].map((e) => [
    Math.min(t[0][e], t[1][e], t[2][e]),
    Math.max(t[0][e], t[1][e], t[2][e]),
  ]) as [Punto2, Punto2, Punto2];
type Punto2 = [number, number];

const enCubitos = (t: Triangulo, hacer: (clave: string) => void) => {
  const [x, y, z] = caja(t).map(([a, b]) => [Math.floor(a / CUBITO), Math.floor(b / CUBITO)]);
  for (let i = x[0]; i <= x[1]; i++)
    for (let j = y[0]; j <= y[1]; j++) for (let k = z[0]; k <= z[1]; k++) hacer(`${i},${j},${k}`);
};

const mapas = new WeakMap<Cuerpo, Map<string, number[]>>();
const mapaDe = (c: Cuerpo) => {
  const hecho = mapas.get(c);
  if (hecho) return hecho;
  const mapa = new Map<string, number[]>();
  c.triangulos.forEach((t, i) =>
    enCubitos(t, (clave) => {
      const lista = mapa.get(clave);
      if (lista) lista.push(i);
      else mapa.set(clave, [i]);
    })
  );
  mapas.set(c, mapa);
  return mapa;
};

const resta = (a: Punto, b: Punto): Punto => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a: Punto, b: Punto): Punto => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const punto = (a: Punto, b: Punto) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Lugar donde el segmento p-q atraviesa el triángulo, si lo atraviesa. */
const atraviesa = (p: Punto, q: Punto, t: Triangulo): Punto | null => {
  const d = resta(q, p);
  const [e1, e2] = [resta(t[1], t[0]), resta(t[2], t[0])];
  const h = cruz(d, e2);
  const a = punto(e1, h);
  if (Math.abs(a) < 1e-12) return null;
  const s = resta(p, t[0]);
  const u = punto(s, h) / a;
  if (u < 0 || u > 1) return null;
  const w = cruz(s, e1);
  const v = punto(d, w) / a;
  if (v < 0 || u + v > 1) return null;
  const f = punto(e2, w) / a;
  return f >= 0 && f <= 1 ? [p[0] + d[0] * f, p[1] + d[1] * f, p[2] + d[2] * f] : null;
};

/** Puntos en los que dos piezas se atraviesan. `a` es la que se mueve; `b`, la que se queda. */
export const cruces = (a: Cuerpo, b: Cuerpo): Punto[] => {
  const mapa = mapaDe(b);
  const puntos: Punto[] = [];
  for (const ta of a.triangulos) {
    const vistos = new Set<number>();
    const ca = caja(ta);
    enCubitos(ta, (clave) => {
      for (const i of mapa.get(clave) ?? []) {
        if (vistos.has(i)) continue;
        vistos.add(i);
        const tb = b.triangulos[i];
        const cb = caja(tb);
        if ([0, 1, 2].some((e) => ca[e][0] > cb[e][1] || cb[e][0] > ca[e][1])) continue;
        for (let e = 0; e < 3; e++) {
          const p = atraviesa(ta[e], ta[(e + 1) % 3], tb) ?? atraviesa(tb[e], tb[(e + 1) % 3], ta);
          if (p) {
            puntos.push(p);
            break;
          }
        }
      }
    });
  }
  return puntos;
};

/** Límites de una lista de puntos, para decir en dónde está el problema. */
export const dondeEstan = (puntos: Punto[]) =>
  ["x", "y", "z"]
    .map((eje, e) => {
      const v = puntos.map((p) => p[e]);
      return `${eje} ${Math.min(...v).toFixed(2)}…${Math.max(...v).toFixed(2)}`;
    })
    .join(", ");
