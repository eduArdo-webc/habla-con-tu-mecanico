import {
  CapsuleGeometry,
  CatmullRomCurve3,
  Path,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { contorno, extruir, suavizar, tornear, type Esquina } from "../frenos/formas.ts";

// Formas sencillas que se repiten en el motor y en el carro.

export type Punto = readonly [x: number, y: number, z: number];
export type Tramo = readonly [desde: number, hasta: number];

/** Caja de orillas redondas, dada por sus límites en cada eje. */
export const caja = (x: Tramo, y: Tramo, z: Tramo, radio = 0.08) =>
  new RoundedBoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0], 4, radio).translate(
    (x[0] + x[1]) / 2,
    (y[0] + y[1]) / 2,
    (z[0] + z[1]) / 2
  );

/** Pasa una pieza torneada, que gira alrededor de X, al eje Z o al eje Y. */
export const haciaZ = <G extends BufferGeometry>(g: G) => g.rotateY(-Math.PI / 2);
export const haciaY = <G extends BufferGeometry>(g: G) => g.rotateZ(Math.PI / 2);

const rodillo = (radio: number, [desde, hasta]: Tramo, orilla: number, segmentos: number) =>
  tornear(
    [
      [desde, 0],
      [desde, radio, orilla],
      [hasta, radio, orilla],
      [hasta, 0],
    ],
    segmentos
  );
const vueltas = (radio: number) => (radio < 0.3 ? 28 : radio < 0.8 ? 48 : 80);

/** Cilindros a lo largo de cada eje. `en` son las otras dos coordenadas. */
export const cilX = (radio: number, x: Tramo, [y, z]: Tramo, orilla = 0.04) =>
  rodillo(radio, x, orilla, vueltas(radio)).translate(0, y, z);
export const cilY = (radio: number, y: Tramo, [x, z]: Tramo, orilla = 0.04) =>
  haciaY(rodillo(radio, y, orilla, vueltas(radio))).translate(x, 0, z);
export const cilZ = (radio: number, z: Tramo, [x, y]: Tramo, orilla = 0.04) =>
  haciaZ(rodillo(radio, z, orilla, vueltas(radio))).translate(x, y, 0);

/** Perfil [x, y] llevado a lo largo de Z. */
export const barraZ = (perfil: readonly Esquina[], [desde, hasta]: Tramo, bisel = 0.06) =>
  suavizar(extruir(contorno(perfil), desde, hasta, bisel));

/** Tornillo hexagonal que apunta a +X desde el origen. */
export const tornillo = (radio: number, alto: number) =>
  suavizar(
    extruir(
      contorno(
        Array.from({ length: 6 }, (_, i): Esquina => {
          const t = (i * Math.PI) / 3;
          return [radio * Math.cos(t), radio * Math.sin(t), radio * 0.1];
        }),
        2
      ),
      0,
      alto,
      Math.min(0.03, alto / 4)
    ).rotateY(Math.PI / 2)
  );

/** Tubo suave que pasa por todos los puntos, con las puntas redondas. */
export const manguera = (puntos: readonly Punto[], radio: number, lisa = 0.5): BufferGeometry[] => {
  const camino = puntos.map((p) => new Vector3(...p));
  const curva = new CatmullRomCurve3(camino, false, "catmullrom", lisa);
  const largo = curva.getLength();
  const lados = radio < 0.12 ? 10 : 24;
  return [
    new TubeGeometry(curva, Math.max(12, Math.ceil(largo / 0.12)), radio, lados),
    ...[camino[0], camino[camino.length - 1]].map(({ x, y, z }) =>
      new SphereGeometry(radio, lados, 12).translate(x, y, z)
    ),
  ];
};

/** Barra recta de un punto a otro. */
export const barra = (a: Punto, b: Punto, radio: number) => {
  const [de, hacia] = [new Vector3(...a), new Vector3(...b)];
  const eje = hacia.clone().sub(de);
  const g = rodillo(radio, [0, eje.length()], Math.min(0.04, radio / 3), vueltas(radio));
  const medio = new Vector3(1, 0, 0).add(eje.normalize());
  // Media vuelta alrededor de la recta que está entre los dos ejes
  const m = medio.lengthSq() > 1e-6 ? medio.normalize() : new Vector3(0, 1, 0);
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  const v = new Vector3();
  for (const atributo of [p, n])
    for (let i = 0; i < atributo.count; i++) {
      v.fromBufferAttribute(atributo, i);
      const voltea = m
        .clone()
        .multiplyScalar(2 * v.dot(m))
        .sub(v);
      atributo.setXYZ(i, voltea.x, voltea.y, voltea.z);
    }
  return g.translate(de.x, de.y, de.z);
};

/** Resorte que sube a lo largo de Y. */
export const resorte = (radio: number, alambre: number, [desde, hasta]: Tramo, espiras: number) => {
  const pasos = espiras * 14;
  const puntos = Array.from({ length: pasos + 1 }, (_, i) => {
    const t = (i / pasos) * espiras * 2 * Math.PI;
    return new Vector3(
      radio * Math.cos(t),
      desde + alambre + ((hasta - desde - 2 * alambre) * i) / pasos,
      radio * Math.sin(t)
    );
  });
  return new TubeGeometry(new CatmullRomCurve3(puntos), pasos * 2, alambre, 12);
};

export type Polea = { en: readonly [x: number, y: number]; radio: number };

/** Contorno de una banda bien estirada alrededor de las poleas, a `extra` de su superficie. */
export const vueltaDeBanda = (poleas: readonly Polea[], extra: number) => {
  const tangentes = poleas.map((a, i) => {
    const b = poleas[(i + 1) % poleas.length];
    const [dx, dy] = [b.en[0] - a.en[0], b.en[1] - a.en[1]];
    const largo = Math.hypot(dx, dy);
    const c = (a.radio - b.radio) / largo;
    const s = Math.sqrt(1 - c * c);
    // Normal del tramo recto; las poleas van en sentido contrario al reloj
    return Math.atan2((dy / largo) * c - (dx / largo) * s, (dx / largo) * c + (dy / largo) * s);
  });
  return poleas.flatMap(({ en, radio }, i) => {
    const entra = tangentes[(i + poleas.length - 1) % poleas.length];
    let sale = tangentes[i];
    while (sale < entra) sale += 2 * Math.PI;
    const n = Math.ceil((sale - entra) * 24) + 1;
    return Array.from({ length: n + 1 }, (_, k) => {
      const t = entra + ((sale - entra) * k) / n;
      return new Vector2(
        en[0] + (radio + extra) * Math.cos(t),
        en[1] + (radio + extra) * Math.sin(t)
      );
    });
  });
};

/** Banda de hule alrededor de las poleas, en el plano XY. */
export const banda = (poleas: readonly Polea[], [desde, hasta]: Tramo, grosor = 0.09) => {
  const forma = new Shape(vueltaDeBanda(poleas, 0.003 + grosor));
  forma.holes = [new Path(vueltaDeBanda(poleas, 0.003))];
  return suavizar(
    new ExtrudeGeometry(forma, { depth: hasta - desde, bevelEnabled: false }).translate(0, 0, desde)
  );
};

/** Polea con dos cejas; la banda va entre ellas. */
export const polea = ({ en, radio }: Polea, [desde, hasta]: Tramo) => {
  const ceja = radio + 0.13;
  const cara = radio * 0.72;
  return haciaZ(
    tornear(
      [
        [desde, 0],
        [desde, ceja, 0.03],
        [desde + 0.06, ceja, 0.03],
        [desde + 0.06, radio],
        [hasta - 0.06, radio],
        [hasta - 0.06, ceja, 0.03],
        [hasta, ceja, 0.03],
        [hasta, cara, 0.03],
        [hasta - 0.16, cara - 0.04, 0.02],
        [hasta - 0.16, radio * 0.3],
        [hasta + 0.02, radio * 0.3, 0.02],
        [hasta + 0.02, 0],
      ],
      72
    )
  ).translate(en[0], en[1], 0);
};

/** Disco delgado con hoyo, alrededor de X. */
export const anillo = ([dentro, fuera]: Tramo, x: Tramo, orilla = 0.02) =>
  tornear(
    [
      [x[0], dentro, orilla],
      [x[1], dentro, orilla],
      [x[1], fuera, orilla],
      [x[0], fuera, orilla],
    ],
    vueltas(fuera)
  );

/** Cápsula centrada en el origen, a lo largo de X. `largo` incluye las puntas. */
export const capsula = (radio: number, largo: number) =>
  new CapsuleGeometry(radio, largo - 2 * radio, 8, 20).rotateZ(Math.PI / 2);
