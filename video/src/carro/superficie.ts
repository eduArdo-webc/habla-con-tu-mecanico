import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";

/**
 * Superficies suaves para la carrocería. Un "campo" dice qué tan lejos está un punto de la pieza:
 * negativo adentro, positivo afuera. Se combinan campos y al final se convierten en una malla.
 */
export type Campo = (x: number, y: number, z: number) => number;
type Punto = readonly [x: number, y: number, z: number];

/** Intersección con la arista redondeada; `k` es qué tanto se redondea. */
export const corte = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + (h * h * k) / 4;
};
/** Unión con el encuentro redondeado. */
export const junta = (a: number, b: number, k: number) => -corte(-a, -b, k);

export const rampa = (desde: number, hasta: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
};

/** Distancia a la recta que va de `a` a `b`; lo que queda a su izquierda es adentro. */
export const lado = (a: readonly [number, number], b: readonly [number, number]) => {
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(b[1] - a[1]) / largo, (a[0] - b[0]) / largo];
  return (u: number, v: number) => (u - a[0]) * nx + (v - a[1]) * ny;
};

const E = 0.02;
export const gradiente = (campo: Campo, x: number, y: number, z: number) =>
  new Vector3(
    campo(x + E, y, z) - campo(x - E, y, z),
    campo(x, y + E, z) - campo(x, y - E, z),
    campo(x, y, z + E) - campo(x, y, z - E)
  ).divideScalar(2 * E);

const BLOQUE = 6;

/**
 * Convierte un campo en malla. Con `espejo` solo se calcula la mitad z >= 0 y se copia al otro
 * lado: el carro es igual de los dos lados.
 */
export const mallar = (campo: Campo, min: Punto, max: Punto, paso: number, espejo = false) => {
  const inicio: Punto = [min[0], min[1], espejo ? -paso / 2 : min[2]];
  const n = [0, 1, 2].map(
    (eje) => Math.ceil((max[eje] - inicio[eje]) / paso / BLOQUE) * BLOQUE + 1
  );
  const indice = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k);
  const valores = new Float32Array(n[0] * n[1] * n[2]).fill(NaN);
  const lugar = (eje: number, i: number) => inicio[eje] + i * paso;
  const medir = (i: number, j: number, k: number) => {
    const q = indice(i, j, k);
    if (Number.isNaN(valores[q])) valores[q] = campo(lugar(0, i), lugar(1, j), lugar(2, k));
    return valores[q];
  };
  const vertices: number[] = [];
  const normales: number[] = [];
  const celdas = new Map<number, number>();
  const esquinas = Array.from({ length: 8 }, (_, e) => [e & 1, (e >> 1) & 1, e >> 2]);
  const aristas = esquinas.flatMap((_, a) =>
    [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => [a, a | bit] as const)
  );
  const lejos = BLOQUE * paso * 1.35;
  const quads: number[] = [];
  const activos: [number, number, number][] = [];
  for (let c = 0; c + 1 < n[2]; c += BLOQUE)
    for (let b = 0; b + 1 < n[1]; b += BLOQUE)
      for (let a = 0; a + 1 < n[0]; a += BLOQUE) {
        const m = BLOQUE / 2;
        if (Math.abs(campo(lugar(0, a + m), lugar(1, b + m), lugar(2, c + m))) < lejos)
          activos.push([a, b, c]);
      }
  const recorrer = (hacer: (i: number, j: number, k: number) => void) => {
    for (const [a, b, c] of activos)
      for (let k = c; k < c + BLOQUE; k++)
        for (let j = b; j < b + BLOQUE; j++) for (let i = a; i < a + BLOQUE; i++) hacer(i, j, k);
  };
  recorrer((i, j, k) => {
    const v = esquinas.map(([x, y, z]) => medir(i + x, j + y, k + z));
    const adentro = v.filter((d) => d < 0).length;
    if (adentro === 0 || adentro === 8) return;
    const p = new Vector3();
    let cruces = 0;
    for (const [a, b] of aristas) {
      if (v[a] < 0 === v[b] < 0) continue;
      const f = v[a] / (v[a] - v[b]);
      const [ea, eb] = [esquinas[a], esquinas[b]];
      p.x += ea[0] + (eb[0] - ea[0]) * f;
      p.y += ea[1] + (eb[1] - ea[1]) * f;
      p.z += ea[2] + (eb[2] - ea[2]) * f;
      cruces++;
    }
    p.divideScalar(cruces);
    p.set(lugar(0, i + p.x), lugar(1, j + p.y), lugar(2, k + p.z));
    const orilla = espejo && k === 0;
    if (orilla) p.z = 0;
    // Lo acerca a la superficie exacta, sin salirse de su celda
    for (let vez = 0; vez < 3; vez++) {
      const g = gradiente(campo, p.x, p.y, p.z);
      const largo = Math.max(g.lengthSq(), 0.2);
      const avance = Math.max(-paso / 2, Math.min(paso / 2, campo(p.x, p.y, p.z) / largo));
      p.addScaledVector(g, -avance);
      if (orilla) p.z = 0;
    }
    const g = gradiente(campo, p.x, p.y, p.z);
    if (orilla) g.z = 0;
    g.normalize();
    celdas.set(indice(i, j, k), vertices.length / 3);
    vertices.push(p.x, p.y, p.z);
    normales.push(g.x, g.y, g.z);
  });
  const ejes = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  recorrer((i, j, k) => {
    const aqui = medir(i, j, k) < 0;
    for (let eje = 0; eje < 3; eje++) {
      const [dx, dy, dz] = ejes[eje];
      if (medir(i + dx, j + dy, k + dz) < 0 === aqui) continue;
      const u = ejes[(eje + 1) % 3];
      const w = ejes[(eje + 2) % 3];
      const cuatro = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ].map(([s, t]) => {
        const c = [0, 1, 2].map((e) => [i, j, k][e] - s * u[e] - t * w[e]);
        return c.some((x) => x < 0) ? undefined : celdas.get(indice(c[0], c[1], c[2]));
      });
      if (cuatro.some((c) => c === undefined)) continue;
      const [a, b, c, d] = cuatro as number[];
      quads.push(...(aqui ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
    }
  });
  const mitad = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(vertices, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
  mitad.setIndex(quads);
  return espejo ? conEspejo(mitad) : mitad;
};

/** Agrega la copia del otro lado (z negativo). */
export const conEspejo = (mitad: BufferGeometry) => {
  const suelta = mitad.index ? mitad.toNonIndexed() : mitad;
  const copiar = (nombre: string) => {
    const original = Array.from(suelta.getAttribute(nombre).array);
    const copia: number[] = [];
    for (let t = 0; t < original.length; t += 9)
      for (const v of [0, 6, 3])
        copia.push(original[t + v], original[t + v + 1], -original[t + v + 2]);
    return new Float32BufferAttribute(original.concat(copia), 3);
  };
  return new BufferGeometry()
    .setAttribute("position", copiar("position"))
    .setAttribute("normal", copiar("normal"));
};
