import { CatmullRomCurve3, Vector3 } from "three";
import { CABLES_FAROS, CAMINO_CALIENTE, CAMINO_FRIO } from "./chasis.ts";
import { capsula, type Punto } from "./piezas.ts";

// Por dónde caminan las fichas de energía y de anticongelante. Coordenadas del carro.

const curva = (puntos: readonly Punto[]) =>
  new CatmullRomCurve3(
    puntos.map((p) => new Vector3(...p)),
    false,
    "catmullrom",
    0.5
  );
export type Camino = { largo: number; en: (d: number) => { punto: Vector3; hacia: Vector3 } };
/** Recorre los puntos a paso parejo, con la misma curva que dibuja las mangueras. */
export const caminoPor = (puntos: readonly Punto[]): Camino => {
  const c = curva(puntos);
  c.arcLengthDivisions = 400;
  const largo = c.getLength();
  return {
    largo,
    en: (d) => {
      const u = Math.min(1, Math.max(0, d / largo));
      return { punto: c.getPointAt(u), hacia: c.getTangentAt(u) };
    },
  };
};

// ---- Anticongelante: del radiador al motor por la manguera de abajo, y de regreso por la de arriba ----

const FRIA = caminoPor(CAMINO_FRIO);
const CALIENTE = caminoPor(CAMINO_CALIENTE);
/** Alturas por las que el agua cruza el radiador, de un tanque al otro. */
const CARRILES = [6.45, 5.25, 4.05].map((y) =>
  caminoPor([
    [17.36, y, -3.95],
    [17.36, y, 3.95],
  ])
);
/** Tramos por los que pasa el agua. Adentro del motor y de los tanques no se ve. */
const TRAMOS = [
  { largo: FRIA.largo, caminos: [FRIA] },
  { largo: 3.5, caminos: [] }, // motor
  { largo: CALIENTE.largo, caminos: [CALIENTE] },
  { largo: 0.8, caminos: [] }, // tanque
  { largo: CARRILES[0].largo, caminos: CARRILES },
  { largo: 0.8, caminos: [] }, // el otro tanque
];
const CIRCUITO = TRAMOS.reduce((suma, { largo }) => suma + largo, 0);
const PUNTA = 0.55; // al entrar o salir de cada tramo la ficha se encoge o crece
export const FICHAS_AGUA = Math.round(CIRCUITO / 1.75);
/** Lugares y tamaño de una ficha: uno en las mangueras y tres cuando se reparte en el radiador. */
export const enCircuito = (ficha: number, va: number) => {
  let d = ((ficha / FICHAS_AGUA) * CIRCUITO + va) % CIRCUITO;
  for (const { largo, caminos } of TRAMOS) {
    if (d < largo) {
      const cabe = Math.min(1, d / PUNTA, (largo - d) / PUNTA);
      return caminos.map((camino) => ({
        ...camino.en(d),
        cabe: caminos.length > 1 ? 0.85 * cabe : cabe,
      }));
    }
    d -= largo;
  }
  return [];
};

/** Cables de los faros, desde la batería. */
export const CAMINOS_FAROS = CABLES_FAROS.map(caminoPor);

/** Ficha acostada a lo largo de X. */
export const geometriaFicha = (radio: number, largo: number) => capsula(radio, largo);
