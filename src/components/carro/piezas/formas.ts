import {
  BufferAttribute,
  BufferGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Path,
  Shape,
  Uint16BufferAttribute,
  Uint32BufferAttribute,
  Vector2,
} from "three";
import { pasosEsquina, vueltas } from "./detalle";

// Todas las piezas se dibujan con estas formas matemáticas; no hay modelos descargados.
// Las geometrías comparten sus vértices (van con índice) para que pesen menos.

export type Esquina = readonly [a: number, b: number, radio?: number];

/** Coseno de unos 46°: si dos caras se doblan más que eso, la arista se ve marcada. */
const ARISTA = 0.69;

export const geometria = (
  posiciones: ArrayLike<number>,
  normales: ArrayLike<number>,
  indice: ArrayLike<number>
) => {
  const g = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(posiciones, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
  const corto = posiciones.length / 3 < 65536;
  g.setIndex(corto ? new Uint16BufferAttribute(indice, 1) : new Uint32BufferAttribute(indice, 1));
  return g;
};

/** Contorno cerrado; cada esquina puede llevar un radio para redondearla. */
export const contorno = (esquinas: readonly Esquina[]): Vector2[] =>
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
    const pasos = pasosEsquina(radio, total);
    return Array.from({ length: pasos + 1 }, (_, k) =>
      inicio
        .clone()
        .rotateAround(new Vector2(), (total * k) / pasos)
        .add(centro)
    );
  });

/** Le pone el mismo número a los renglones iguales de una tabla de `ancho` columnas. */
const agrupar = (tabla: Int32Array, ancho: number) => {
  const total = tabla.length / ancho;
  let casillas = 16;
  while (casillas < total * 2) casillas *= 2;
  const primera = new Int32Array(casillas).fill(-1);
  const grupo = new Int32Array(total);
  const muestra: number[] = [];
  for (let i = 0; i < total; i++) {
    let h = 0;
    for (let c = 0; c < ancho; c++)
      h = Math.imul(h ^ tabla[i * ancho + c], 0x9e3779b1) ^ (h >>> 15);
    let en = (h ^ (h >>> 13)) & (casillas - 1);
    for (;;) {
      const g = primera[en];
      if (g < 0) {
        primera[en] = grupo[i] = muestra.length;
        muestra.push(i);
        break;
      }
      let iguales = true;
      for (let c = 0; c < ancho && iguales; c++)
        iguales = tabla[muestra[g] * ancho + c] === tabla[i * ancho + c];
      if (iguales) {
        grupo[i] = g;
        break;
      }
      en = (en + 1) & (casillas - 1);
    }
  }
  return { grupo, muestra };
};

/** Junta los vértices repetidos de una lista de triángulos sueltos. */
export const soldar = (posiciones: ArrayLike<number>, normales: ArrayLike<number>) => {
  const total = posiciones.length / 3;
  const tabla = new Int32Array(total * 6);
  for (let i = 0; i < total; i++)
    for (let e = 0; e < 3; e++) {
      tabla[i * 6 + e] = Math.round(posiciones[i * 3 + e] * 1e4);
      tabla[i * 6 + 3 + e] = Math.round(normales[i * 3 + e] * 200);
    }
  const { grupo, muestra } = agrupar(tabla, 6);
  const p = new Float32Array(muestra.length * 3);
  const n = new Float32Array(muestra.length * 3);
  muestra.forEach((de, i) => {
    for (let e = 0; e < 3; e++) {
      p[i * 3 + e] = posiciones[de * 3 + e];
      n[i * 3 + e] = normales[de * 3 + e];
    }
  });
  return geometria(p, n, grupo);
};

/**
 * Suaviza las curvas y respeta las aristas marcadas. Los triángulos grandes pesan más:
 * así una cara plana se ve plana aunque su orilla esté redondeada.
 */
export const suavizar = (forma: BufferGeometry) => {
  const suelta = forma.index ? forma.toNonIndexed() : forma;
  const p = suelta.getAttribute("position").array;
  const vertices = p.length / 3;
  const tabla = new Int32Array(p.length);
  for (let i = 0; i < p.length; i++) tabla[i] = Math.round(p[i] * 1e4);
  const { grupo, muestra } = agrupar(tabla, 3);
  // Cada cara: su normal y su tamaño
  const cara = new Float64Array((vertices / 3) * 4);
  // Lista ligada de los vértices que están en el mismo lugar
  const ultimo = new Int32Array(muestra.length).fill(-1);
  const anterior = new Int32Array(vertices);
  for (let i = 0; i < vertices; i++) {
    anterior[i] = ultimo[grupo[i]];
    ultimo[grupo[i]] = i;
    if (i % 3) continue;
    const a = i * 3;
    const [ux, uy, uz] = [p[a + 3] - p[a], p[a + 4] - p[a + 1], p[a + 5] - p[a + 2]];
    const [vx, vy, vz] = [p[a + 6] - p[a], p[a + 7] - p[a + 1], p[a + 8] - p[a + 2]];
    const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    cara.set([nx, ny, nz, Math.hypot(nx, ny, nz)], (i / 3) * 4);
  }
  const buenos: number[] = [];
  const normales: number[] = [];
  for (let t = 0; t < vertices; t += 3) {
    const c = (t / 3) * 4;
    const mide = cara[c + 3];
    if (mide < 1e-10) continue;
    for (let i = t; i < t + 3; i++) {
      let [x, y, z] = [0, 0, 0];
      for (let j = ultimo[grupo[i]]; j >= 0; j = anterior[j]) {
        const o = ((j / 3) | 0) * 4;
        const punto = cara[o] * cara[c] + cara[o + 1] * cara[c + 1] + cara[o + 2] * cara[c + 2];
        if (punto <= ARISTA * cara[o + 3] * mide) continue;
        x += cara[o];
        y += cara[o + 1];
        z += cara[o + 2];
      }
      const largo = Math.hypot(x, y, z);
      buenos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      normales.push(x / largo, y / largo, z / largo);
    }
  }
  return soldar(buenos, normales);
};

/** Gira un contorno [x, radio] alrededor del eje X. */
export const tornear = (esquinas: readonly Esquina[], segmentos?: number) => {
  const puntos = contorno(esquinas);
  const area = puntos.reduce((suma, p, i) => suma + p.cross(puntos[(i + 1) % puntos.length]), 0);
  if (area < 0) puntos.reverse();
  const lados = segmentos ?? vueltas(Math.max(...puntos.map(({ y }) => y)));
  const cuantos = puntos.length;
  const NADA = 1e-6;
  /** Normal del tramo que empieza en cada punto, con el tamaño de su superficie. */
  const tramos = puntos.map((a, i) => {
    const b = puntos[(i + 1) % cuantos];
    const largo = Math.hypot(b.x - a.x, b.y - a.y);
    if (largo < NADA || (a.y < NADA && b.y < NADA)) return undefined;
    return { x: (b.y - a.y) / largo, y: (a.x - b.x) / largo, peso: largo * (a.y + b.y) };
  });
  const posiciones: number[] = [];
  const normales: number[] = [];
  const indice: number[] = [];
  const cosenos = Array.from({ length: lados }, (_, j) => {
    const t = (2 * Math.PI * j) / lados;
    return [Math.cos(t), Math.sin(t)] as const;
  });
  const aro = (p: Vector2, tramo: number, vecino: number) => {
    const aqui = tramos[tramo]!;
    const otro = tramos[vecino];
    let [x, y] = [aqui.x, aqui.y];
    if (otro && p.y >= NADA && aqui.x * otro.x + aqui.y * otro.y > ARISTA) {
      x = aqui.x * aqui.peso + otro.x * otro.peso;
      y = aqui.y * aqui.peso + otro.y * otro.peso;
      const largo = Math.hypot(x, y);
      x /= largo;
      y /= largo;
    }
    const inicio = posiciones.length / 3;
    for (const [c, s] of cosenos) {
      posiciones.push(p.x, p.y * c, p.y * s);
      normales.push(x, y * c, y * s);
    }
    return { inicio, x, y };
  };
  let previo: ReturnType<typeof aro> | undefined;
  puntos.forEach((a, i) => {
    if (!tramos[i]) return (previo = undefined);
    const b = puntos[(i + 1) % cuantos];
    // Si la orilla es suave, este tramo usa los mismos vértices con los que terminó el anterior
    const nuevo = aro(a, i, (i + cuantos - 1) % cuantos);
    const mismos = previo && Math.hypot(previo.x - nuevo.x, previo.y - nuevo.y) < 1e-4;
    if (mismos) {
      posiciones.length = normales.length = nuevo.inicio * 3;
    }
    const de = mismos ? previo!.inicio : nuevo.inicio;
    const final = aro(b, i, (i + 1) % cuantos);
    for (let j = 0; j < lados; j++) {
      const k = (j + 1) % lados;
      if (b.y >= NADA) indice.push(de + j, final.inicio + j, final.inicio + k);
      if (a.y >= NADA) indice.push(de + j, final.inicio + (b.y >= NADA ? k : j), de + k);
    }
    previo = final;
    return undefined;
  });
  return geometria(posiciones, normales, indice);
};

/** Extruye un contorno de `desde` a `hasta` sin que el bisel agrande la pieza. */
export const extruir = (
  puntos: Vector2[],
  desde: number,
  hasta: number,
  bisel: number,
  huecos: Vector2[][] = []
) => {
  const forma = new Shape(puntos);
  forma.holes = huecos.map((h) => new Path(h));
  return new ExtrudeGeometry(forma, {
    depth: hasta - desde - 2 * bisel,
    steps: 1,
    bevelEnabled: bisel > 0,
    bevelThickness: bisel,
    bevelSize: bisel,
    bevelOffset: -bisel,
    bevelSegments: bisel > 0 ? pasosEsquina(bisel, Math.PI / 2) : 0,
  }).translate(0, 0, desde + bisel);
};

/** Une varias formas del mismo color en una sola. */
export const unir = (...partes: BufferGeometry[]) => {
  const vertices = partes.reduce((s, g) => s + g.getAttribute("position").count, 0);
  const indices = partes.reduce(
    (s, g) => s + (g.index ? g.index.count : g.getAttribute("position").count),
    0
  );
  const p = new Float32Array(vertices * 3);
  const n = new Float32Array(vertices * 3);
  const indice = vertices < 65536 ? new Uint16Array(indices) : new Uint32Array(indices);
  let [v, i] = [0, 0];
  for (const g of partes) {
    const { count, array } = g.getAttribute("position");
    p.set(array, v * 3);
    n.set(g.getAttribute("normal").array, v * 3);
    const suyo = g.index?.array;
    const cuantos = suyo?.length ?? count;
    for (let k = 0; k < cuantos; k++) indice[i + k] = v + (suyo ? suyo[k] : k);
    v += count;
    i += cuantos;
  }
  return new BufferGeometry()
    .setAttribute("position", new BufferAttribute(p, 3))
    .setAttribute("normal", new BufferAttribute(n, 3))
    .setIndex(new BufferAttribute(indice, 1));
};

/** Agrega la copia del otro lado (z negativo). Lo que está justo a la mitad no se repite. */
export const conEspejo = (mitad: BufferGeometry) => {
  const p = mitad.getAttribute("position").array;
  const n = mitad.getAttribute("normal").array;
  const total = p.length / 3;
  const indice = mitad.index
    ? Array.from(mitad.index.array)
    : Array.from({ length: total }, (_, i) => i);
  const posiciones = Array.from(p);
  const normales = Array.from(n);
  const reflejo = new Int32Array(total);
  for (let i = 0; i < total; i++) {
    if (p[i * 3 + 2] === 0 && n[i * 3 + 2] === 0) {
      reflejo[i] = i;
      continue;
    }
    reflejo[i] = posiciones.length / 3;
    posiciones.push(p[i * 3], p[i * 3 + 1], -p[i * 3 + 2]);
    normales.push(n[i * 3], n[i * 3 + 1], -n[i * 3 + 2]);
  }
  const suyos = indice.length;
  for (let t = 0; t < suyos; t += 3)
    indice.push(reflejo[indice[t]], reflejo[indice[t + 2]], reflejo[indice[t + 1]]);
  return geometria(posiciones, normales, indice);
};
