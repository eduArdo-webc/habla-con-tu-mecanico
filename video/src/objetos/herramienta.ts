import { Path, Shape, Vector2 } from "three";
import { cilindro } from "../frenos/formas.ts";
import { extruirForma } from "./formas.ts";

export const HERRAMIENTA = { largo: 1.25, ojo: 0.36, punta: 0.25, medio: 0.115 } as const;
const TORNILLO = 0.21;

const hexagono = (radio: number, hacia: 1 | -1 = 1) =>
  Array.from({ length: 6 }, (_, i) => {
    const t = (hacia * (i * Math.PI)) / 3;
    return new Vector2(radio * Math.cos(t), radio * Math.sin(t));
  });

const arco = (x: number, radio: number, de: number, a: number, pasos = 48) =>
  Array.from({ length: pasos + 1 }, (_, i) => {
    const t = de + ((a - de) * i) / pasos;
    return new Vector2(x + radio * Math.cos(t), radio * Math.sin(t));
  });

/** Llave de ojo acostada a lo largo de X; su ojo queda en el origen y abraza al tornillo. */
export const geometriaHerramienta = () => {
  const { largo, ojo, punta, medio } = HERRAMIENTA;
  const [a, b] = [Math.asin(medio / ojo), Math.asin(medio / punta)];
  const forma = new Shape([
    ...arco(0, ojo, a, 2 * Math.PI - a),
    ...arco(largo - punta, punta, -Math.PI + b, Math.PI - b),
  ]);
  forma.holes.push(
    new Path(hexagono(TORNILLO + 0.012, -1)),
    new Path(arco(largo - punta, 0.13, 2 * Math.PI, 0))
  );
  return extruirForma(forma, 0.07, 0.23, 0.03);
};

export const geometriaTornillo = () => extruirForma(new Shape(hexagono(TORNILLO)), 0, 0.3, 0.03);
/** Rondana debajo de la llave. */
export const geometriaRondana = () => cilindro(0.32, 0, 0.06, 0.02).rotateY(-Math.PI / 2);
