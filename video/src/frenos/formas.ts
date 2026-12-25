import {
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Todas las piezas se dibujan con estas formas matemáticas; no hay modelos descargados.

export type Esquina = readonly [a: number, b: number, radio?: number];

/** Contorno cerrado; cada esquina puede llevar un radio para redondearla. */
export const contorno = (esquinas: readonly Esquina[], pasos = 6): Vector2[] =>
  esquinas.flatMap(([a, b, radio = 0], i) => {
    const punto = new Vector2(a, b);
    if (radio === 0) return [punto];
    const anterior = esquinas[(i + esquinas.length - 1) % esquinas.length];
    const siguiente = esquinas[(i + 1) % esquinas.length];
    const u = new Vector2(anterior[0], anterior[1]).sub(punto).normalize();
    const v = new Vector2(siguiente[0], siguiente[1]).sub(punto).normalize();
    const medio = Math.acos(u.dot(v)) / 2;
    const centro = u
      .clone()
      .add(v)
      .normalize()
      .multiplyScalar(radio / Math.sin(medio))
      .add(punto);
    const tangente = radio / Math.tan(medio);
    const inicio = u.multiplyScalar(tangente).add(punto).sub(centro);
    const fin = v.multiplyScalar(tangente).add(punto).sub(centro);
    const total = Math.atan2(inicio.cross(fin), inicio.dot(fin));
    return Array.from({ length: pasos + 1 }, (_, k) =>
      inicio
        .clone()
        .rotateAround(new Vector2(), (total * k) / pasos)
        .add(centro)
    );
  });

/**
 * Suaviza las curvas y respeta las aristas de más de 40°. Los triángulos grandes pesan más:
 * así una cara plana se ve plana aunque su orilla esté redondeada.
 */
export const suavizar = (geometria: BufferGeometry) => {
  const suelta = geometria.index ? geometria.toNonIndexed() : geometria;
  const p = suelta.getAttribute("position");
  const punto = (i: number) => new Vector3().fromBufferAttribute(p, i);
  const clave = (i: number) =>
    [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e4)).join();
  const vecinos = new Map<string, Vector3[]>();
  const caras: Vector3[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const a = punto(i);
    const cara = punto(i + 1)
      .sub(a)
      .cross(punto(i + 2).sub(a));
    caras.push(cara);
    for (let k = i; k < i + 3; k++) {
      const lista = vecinos.get(clave(k)) ?? [];
      vecinos.set(clave(k), lista.concat(cara));
    }
  }
  const normales: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const cara = caras[Math.floor(i / 3)];
    const suma = new Vector3();
    for (const otra of vecinos.get(clave(i)) ?? []) {
      if (otra.dot(cara) > 0.76 * otra.length() * cara.length()) suma.add(otra);
    }
    normales.push(...(suma.lengthSq() > 0 ? suma.normalize() : new Vector3(0, 1, 0)).toArray());
  }
  return suelta.setAttribute("normal", new Float32BufferAttribute(normales, 3));
};

/** Gira un contorno [x, radio] alrededor del eje X. */
export const tornear = (esquinas: readonly Esquina[], segmentos = 144) => {
  const puntos = contorno(esquinas).map(({ x, y }) => new Vector2(y, x));
  const area = puntos.reduce((suma, p, i) => suma + p.cross(puntos[(i + 1) % puntos.length]), 0);
  if (area < 0) puntos.reverse();
  puntos.push(puntos[0].clone());
  return suavizar(new LatheGeometry(puntos, segmentos).rotateZ(-Math.PI / 2));
};

/** Cilindro a lo largo de X con las orillas redondeadas. */
export const cilindro = (radio: number, desde: number, hasta: number, orilla: number) =>
  tornear(
    [
      [desde, 0],
      [desde, radio, orilla],
      [hasta, radio, orilla],
      [hasta, 0],
    ],
    96
  );

/** Extruye un contorno de `desde` a `hasta` sin que el bisel agrande la pieza. */
export const extruir = (
  puntos: Vector2[],
  desde: number,
  hasta: number,
  bisel: number,
  pasos = 1
) =>
  new ExtrudeGeometry(new Shape(puntos), {
    depth: hasta - desde - 2 * bisel,
    steps: pasos,
    bevelThickness: bisel,
    bevelSize: bisel,
    bevelOffset: -bisel,
    bevelSegments: 5,
  }).translate(0, 0, desde + bisel);

/** Rebanada de anillo alrededor del eje: entre dos radios, dos ángulos y dos lugares en X. */
export const sector = (
  [r0, r1]: readonly [number, number],
  [t0, t1]: readonly [number, number],
  [x0, x1]: readonly [number, number],
  bisel: number
) => {
  // Cada tramo mide más que la esquina redondeada, para que el contorno no se cruce
  const esquina = bisel * 1.15;
  const n = Math.min(
    Math.ceil((t1 - t0) * 40),
    Math.max(2, Math.floor(((t1 - t0) * r0) / (1.3 * esquina)))
  );
  const arco = (r: number, de: number, a: number): Esquina[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = de + ((a - de) * i) / n;
      return [-r * Math.cos(t), r * Math.sin(t), i === 0 || i === n ? esquina : 0];
    });
  const puntos = contorno([...arco(r1, t0, t1), ...arco(r0, t1, t0)], 4);
  return suavizar(extruir(puntos, x0, x1, bisel).rotateY(Math.PI / 2));
};

/** Lleva un perfil [x, radio] por un arco alrededor del eje, de -angulo a +angulo. */
export const barrer = (esquinas: readonly Esquina[], angulo: number, bisel: number) => {
  const radio = Math.max(...esquinas.map(([, r]) => r));
  const mitad = angulo * radio;
  const geometria = extruir(contorno(esquinas), -mitad, mitad, bisel, 28).toNonIndexed();
  const p = geometria.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const t = -p.getZ(i) / radio;
    p.setXYZ(i, p.getX(i), p.getY(i) * Math.sin(t), p.getY(i) * Math.cos(t));
  }
  return suavizar(geometria);
};

/** Mitad de una pieza: -1 es la de abajo (y < 0) y 1 la de arriba. */
export type Mitad = -1 | 1;

/** Parte una pieza en y = 0 y se queda con una mitad, para enseñarla por dentro. */
export const cortar = (geometria: BufferGeometry, mitad: Mitad = -1) => {
  const suelta = geometria.index ? geometria.toNonIndexed() : geometria;
  const p = suelta.getAttribute("position");
  const n = suelta.getAttribute("normal");
  const posiciones: number[] = [];
  const normales: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const triangulo = [i, i + 1, i + 2].map((k) => [
      p.getX(k),
      p.getY(k),
      p.getZ(k),
      n.getX(k),
      n.getY(k),
      n.getZ(k),
    ]);
    const queda = triangulo.flatMap((a, k) => {
      const b = triangulo[(k + 1) % 3];
      const [quedaA, quedaB] = [a[1] * mitad >= 0, b[1] * mitad >= 0];
      const puntos = quedaA ? [a] : [];
      if (quedaA !== quedaB) {
        const f = a[1] / (a[1] - b[1]);
        puntos.push(a.map((valor, j) => (j === 1 ? 0 : valor + (b[j] - valor) * f)));
      }
      return puntos;
    });
    for (let k = 2; k < queda.length; k++) {
      for (const v of [queda[0], queda[k - 1], queda[k]]) {
        posiciones.push(v[0], v[1], v[2]);
        normales.push(v[3], v[4], v[5]);
      }
    }
  }
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(posiciones, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
};

/** Cara plana del corte, en y = 0, a partir de un contorno [x, z]. */
export const caraDelCorte = (esquinas: readonly Esquina[]) =>
  new ShapeGeometry(
    new Shape(contorno(esquinas.map(([x, z, radio]) => [x, -z, radio] as const)))
  ).rotateX(-Math.PI / 2);

/** Une varias formas del mismo color en una sola. */
export const unir = (...partes: BufferGeometry[]) => {
  const iguales = partes.map((parte) => {
    const suelta = parte.index ? parte.toNonIndexed() : parte;
    suelta.deleteAttribute("uv");
    suelta.clearGroups();
    return suelta;
  });
  return mergeGeometries(iguales);
};
