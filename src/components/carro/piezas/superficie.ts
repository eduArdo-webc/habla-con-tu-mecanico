import { conEspejo, geometria } from "./formas";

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
/** Tamaño de los bloques que se saltan enteros cuando están lejos de la superficie. */
const BLOQUE = 6;
// Las 8 esquinas de una celda van numeradas con un bit por eje; estas son sus 12 aristas
const ARISTAS = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((a) =>
  [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => [a, a | bit] as const)
);

/**
 * Convierte en malla la mitad z >= 0 de un campo y le agrega su reflejo: el carro es igual de los
 * dos lados.
 */
export const mallar = (campo: Campo, min: Punto, max: Punto, paso: number) => {
  const inicio = [min[0], min[1], -paso / 2];
  const [nx, ny, nz] = [0, 1, 2].map(
    (eje) => Math.ceil((max[eje] - inicio[eje]) / paso / BLOQUE) * BLOQUE + 1
  );
  const saltos = [1, nx, nx * ny];
  const valores = new Float32Array(nx * ny * nz).fill(NaN);
  const medir = (i: number, j: number, k: number) => {
    const q = i + nx * (j + ny * k);
    const hecho = valores[q];
    if (hecho === hecho) return hecho;
    return (valores[q] = campo(inicio[0] + i * paso, inicio[1] + j * paso, inicio[2] + k * paso));
  };
  const lejos = BLOQUE * paso * 1.35;
  const activos: [number, number, number][] = [];
  const medio = (BLOQUE / 2) * paso;
  for (let c = 0; c + 1 < nz; c += BLOQUE)
    for (let b = 0; b + 1 < ny; b += BLOQUE)
      for (let a = 0; a + 1 < nx; a += BLOQUE) {
        const [x, y, z] = [a, b, c].map((n, e) => inicio[e] + n * paso + medio);
        if (Math.abs(campo(x, y, z)) < lejos) activos.push([a, b, c]);
      }
  const recorrer = (hacer: (i: number, j: number, k: number) => void) => {
    for (const [a, b, c] of activos)
      for (let k = c; k < c + BLOQUE; k++)
        for (let j = b; j < b + BLOQUE; j++) for (let i = a; i < a + BLOQUE; i++) hacer(i, j, k);
  };

  // Un vértice en cada celda por la que pasa la superficie
  const vertices: number[] = [];
  const normales: number[] = [];
  const celdas = new Int32Array(valores.length).fill(-1);
  const v = new Float64Array(8);
  recorrer((i, j, k) => {
    let adentro = 0;
    for (let e = 0; e < 8; e++) {
      v[e] = medir(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2));
      if (v[e] < 0) adentro++;
    }
    if (adentro === 0 || adentro === 8) return;
    let [x, y, z, cruces] = [0, 0, 0, 0];
    for (const [a, b] of ARISTAS) {
      if (v[a] < 0 === v[b] < 0) continue;
      const f = v[a] / (v[a] - v[b]);
      const bit = a ^ b;
      x += (a & 1) + (bit === 1 ? f : 0);
      y += ((a >> 1) & 1) + (bit === 2 ? f : 0);
      z += (a >> 2) + (bit === 4 ? f : 0);
      cruces++;
    }
    const orilla = k === 0;
    x = inicio[0] + (i + x / cruces) * paso;
    y = inicio[1] + (j + y / cruces) * paso;
    z = orilla ? 0 : inicio[2] + (k + z / cruces) * paso;
    let [gx, gy, gz] = [0, 0, 0];
    const inclina = () => {
      gx = (campo(x + E, y, z) - campo(x - E, y, z)) / (2 * E);
      gy = (campo(x, y + E, z) - campo(x, y - E, z)) / (2 * E);
      gz = orilla ? 0 : (campo(x, y, z + E) - campo(x, y, z - E)) / (2 * E);
    };
    // Lo acerca a la superficie exacta, sin salirse de su celda
    for (let vez = 0; vez < 3; vez++) {
      const d = campo(x, y, z);
      if (Math.abs(d) < 1e-3) break;
      inclina();
      const largo = Math.max(gx * gx + gy * gy + gz * gz, 0.2);
      const avance = Math.max(-paso / 2, Math.min(paso / 2, d / largo));
      x -= gx * avance;
      y -= gy * avance;
      z -= gz * avance;
    }
    inclina();
    const largo = Math.hypot(gx, gy, gz);
    celdas[i + nx * (j + ny * k)] = vertices.length / 3;
    vertices.push(x, y, z);
    normales.push(gx / largo, gy / largo, gz / largo);
  });

  // Un cuadro alrededor de cada arista que cruza la superficie
  const indice: number[] = [];
  recorrer((i, j, k) => {
    const aqui = medir(i, j, k) < 0;
    const q = i + nx * (j + ny * k);
    const lugar = [i, j, k];
    for (let eje = 0; eje < 3; eje++) {
      if (
        medir(i + (eje === 0 ? 1 : 0), j + (eje === 1 ? 1 : 0), k + (eje === 2 ? 1 : 0)) < 0 ===
        aqui
      )
        continue;
      const [u, w] = [(eje + 1) % 3, (eje + 2) % 3];
      if (lugar[u] === 0 || lugar[w] === 0) continue;
      const a = celdas[q];
      const b = celdas[q - saltos[u]];
      const c = celdas[q - saltos[u] - saltos[w]];
      const d = celdas[q - saltos[w]];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (aqui) indice.push(a, b, c, a, c, d);
      else indice.push(a, c, b, a, d, c);
    }
  });
  return conEspejo(geometria(vertices, normales, indice));
};
