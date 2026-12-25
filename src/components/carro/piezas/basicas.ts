import {
  CatmullRomCurve3,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { DETALLE, pasosEsquina, vueltas } from "./detalle";
import { contorno, extruir, geometria, suavizar, tornear, type Esquina } from "./formas";

// Formas sencillas que se repiten en el motor y en el carro.

export type Punto = readonly [x: number, y: number, z: number];
export type Tramo = readonly [desde: number, hasta: number];

/** Caja de orillas redondas, dada por sus límites en cada eje. */
export const caja = (x: Tramo, y: Tramo, z: Tramo, radio = 0.08) => {
  const lados = [x, y, z].map(([a, b]) => ({ centro: (a + b) / 2, medio: (b - a) / 2 }));
  const r = Math.min(radio, ...lados.map(({ medio }) => medio));
  const posiciones: number[] = [];
  const normales: number[] = [];
  const indice: number[] = [];
  /** Agrega un vértice de la esquina que está hacia `signo`, sobre la normal `n`. */
  const vertice = (signo: readonly number[], n: readonly number[]) => {
    const largo = Math.hypot(n[0], n[1], n[2]);
    for (let e = 0; e < 3; e++) {
      const { centro, medio } = lados[e];
      posiciones.push(centro + signo[e] * (medio - r) + (r * n[e]) / largo);
      normales.push(n[e] / largo);
    }
    return posiciones.length / 3 - 1;
  };
  // Cada orilla lleva un número par de tramos; con uno solo queda como chaflán
  const pasos = pasosEsquina(r, Math.PI / 2);
  if (pasos === 1) {
    // Tres vértices por esquina, uno por cada cara
    const v = Array.from({ length: 24 }, (_, i) => {
      const signo = [i & 1, (i >> 1) & 1, (i >> 2) & 1].map((s) => 2 * s - 1);
      const eje = Math.floor(i / 8);
      return vertice(
        signo,
        [0, 1, 2].map((e) => (e === eje ? signo[e] : 0))
      );
    });
    const en = (esquina: number, eje: number) => v[eje * 8 + esquina];
    const cuadro = (a: number, b: number, c: number, d: number, alReves: boolean) =>
      indice.push(...(alReves ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
    for (let eje = 0; eje < 3; eje++) {
      const [u, w] = [1 << ((eje + 1) % 3), 1 << ((eje + 2) % 3)];
      for (const s of [0, 1 << eje])
        cuadro(en(s, eje), en(s | u, eje), en(s | u | w, eje), en(s | w, eje), s === 0);
      // Orillas que corren a lo largo de este eje, entre las otras dos caras
      const largo = 1 << eje;
      const [eu, ew] = [(eje + 1) % 3, (eje + 2) % 3];
      for (const o of [0, u, w, u | w])
        cuadro(en(o, eu), en(o, ew), en(o | largo, ew), en(o | largo, eu), o === u || o === w);
    }
    for (let o = 0; o < 8; o++) {
      const derecha = ((o & 1) + ((o >> 1) & 1) + ((o >> 2) & 1)) % 2 === 1;
      indice.push(en(o, 0), en(o, derecha ? 1 : 2), en(o, derecha ? 2 : 1));
    }
    return geometria(posiciones, normales, indice);
  }
  const m = Math.ceil(pasos / 2);
  const numeros = new Map<number, number>();
  const n = 2 * m + 2;
  /** `c` va de 0 a 2m+1 en cada eje: la mitad es de un lado de la caja y la mitad del otro. */
  const punto = (c: readonly number[]) => {
    const clave = c[0] + n * (c[1] + n * c[2]);
    let hecho = numeros.get(clave);
    if (hecho === undefined) {
      const signo = c.map((k) => (k > m ? 1 : -1));
      hecho = vertice(
        signo,
        c.map((k) => (k > m ? k - m - 1 : k - m))
      );
      numeros.set(clave, hecho);
    }
    return hecho;
  };
  for (let eje = 0; eje < 3; eje++)
    for (const lado of [0, n - 1])
      for (let i = 0; i + 1 < n; i++)
        for (let j = 0; j + 1 < n; j++) {
          const [a, b, c, d] = [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ].map(([u, w]) => {
            const donde = [0, 0, 0];
            donde[eje] = lado;
            donde[(eje + 1) % 3] = u;
            donde[(eje + 2) % 3] = w;
            return punto(donde);
          });
          indice.push(...(lado ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
        }
  return geometria(posiciones, normales, indice);
};

/** Pasa una pieza torneada, que gira alrededor de X, al eje Z o al eje Y. */
export const haciaZ = <G extends BufferGeometry>(g: G) => g.rotateY(-Math.PI / 2);
export const haciaY = <G extends BufferGeometry>(g: G) => g.rotateZ(Math.PI / 2);

const rodillo = (radio: number, [desde, hasta]: Tramo, orilla: number) =>
  tornear([
    [desde, 0],
    [desde, radio, orilla],
    [hasta, radio, orilla],
    [hasta, 0],
  ]);

/** Cilindros a lo largo de cada eje. `en` son las otras dos coordenadas. */
export const cilX = (radio: number, x: Tramo, [y, z]: Tramo, orilla = 0.04) =>
  rodillo(radio, x, orilla).translate(0, y, z);
export const cilY = (radio: number, y: Tramo, [x, z]: Tramo, orilla = 0.04) =>
  haciaY(rodillo(radio, y, orilla)).translate(x, 0, z);
export const cilZ = (radio: number, z: Tramo, [x, y]: Tramo, orilla = 0.04) =>
  haciaZ(rodillo(radio, z, orilla)).translate(x, y, 0);

/** Perfil [x, y] llevado a lo largo de Z. */
export const barraZ = (perfil: readonly Esquina[], [desde, hasta]: Tramo, bisel = 0.06) =>
  suavizar(extruir(contorno(perfil), desde, hasta, bisel));

/** Planta dibujada en [x, z] y levantada de una altura a otra. Puede llevar un hueco. */
export const levantar = (
  planta: readonly Tramo[],
  [desde, hasta]: Tramo,
  bisel = 0.03,
  huecos: readonly (readonly Tramo[])[] = []
) => {
  const puntos = (lista: readonly Tramo[]) => lista.map(([x, z]) => new Vector2(x, -z));
  return suavizar(
    extruir(puntos(planta), desde, hasta, bisel, huecos.map(puntos)).rotateX(-Math.PI / 2)
  );
};

/** Tornillo hexagonal que apunta a +X desde el origen. */
export const tornillo = (radio: number, alto: number) =>
  suavizar(
    extruir(
      contorno(
        Array.from({ length: 6 }, (_, i): Esquina => {
          const t = (i * Math.PI) / 3;
          return [radio * Math.cos(t), radio * Math.sin(t), radio < 0.18 ? 0 : radio * 0.1];
        })
      ),
      0,
      alto,
      Math.min(0.03, alto / 4)
    ).rotateY(Math.PI / 2)
  );

/** Tubo suave que pasa por todos los puntos. Con `puntas`, termina redondo. */
export const manguera = (
  puntos: readonly Punto[],
  radio: number,
  puntas = true,
  lisa = 0.5
): BufferGeometry[] => {
  const camino = puntos.map((p) => new Vector3(...p));
  const curva = new CatmullRomCurve3(camino, false, "catmullrom", lisa);
  const lados = vueltas(radio);
  const tramos = Math.max(4 * (puntos.length - 1), Math.ceil(curva.getLength() / DETALLE.tramo));
  return [
    new TubeGeometry(curva, tramos, radio, lados),
    ...(puntas ? [camino[0], camino[camino.length - 1]] : []).map(({ x, y, z }) =>
      new SphereGeometry(radio, lados, Math.ceil(lados / 2)).translate(x, y, z)
    ),
  ];
};

/** Barra recta de un punto a otro. */
export const barra = (a: Punto, b: Punto, radio: number) => {
  const [de, hacia] = [new Vector3(...a), new Vector3(...b)];
  const eje = hacia.clone().sub(de);
  const g = rodillo(radio, [0, eje.length()], Math.min(0.04, radio / 3));
  const medio = new Vector3(1, 0, 0).add(eje.normalize());
  // Media vuelta alrededor de la recta que está entre los dos ejes
  const m = medio.lengthSq() > 1e-6 ? medio.normalize() : new Vector3(0, 1, 0);
  const v = new Vector3();
  for (const atributo of [g.getAttribute("position"), g.getAttribute("normal")])
    for (let i = 0; i < atributo.count; i++) {
      v.fromBufferAttribute(atributo, i);
      const doble = 2 * v.dot(m);
      atributo.setXYZ(i, m.x * doble - v.x, m.y * doble - v.y, m.z * doble - v.z);
    }
  return g.translate(de.x, de.y, de.z);
};

/** Disco delgado con hoyo, alrededor de X. */
export const anillo = ([dentro, fuera]: Tramo, x: Tramo, orilla = 0.02) =>
  tornear([
    [x[0], dentro, orilla],
    [x[1], dentro, orilla],
    [x[1], fuera, orilla],
    [x[0], fuera, orilla],
  ]);
