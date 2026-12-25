import { avance } from "../guion.ts";
import type { Veredicto } from "../Rotulos.tsx";

/** Segundos que tarda en irse una escena y en llegar la siguiente. */
export const SALE = 0.55;
export const ENTRA = 0.65;

/** Título de una parte del video, con o sin pastilla de color. */
export type Letrero = {
  renglones: string[];
  tramo: readonly [desde: number, hasta: number];
  pastilla?: { tipo: Veredicto; texto: string; desde: number };
};

/** Recorrido de la cámara o de una pieza: a qué hora llega a cada parada. Entre paradas va suave. */
export type Parada<T> = readonly [sale: number, llega: number, valor: T];

/** Valor en el segundo `s`; `mezclar` combina dos paradas. */
export const recorrer = <T>(
  s: number,
  inicio: T,
  paradas: readonly Parada<T>[],
  mezclar: (a: T, b: T, k: number) => T
) =>
  paradas.reduce(
    (valor, [sale, llega, siguiente]) =>
      s <= sale ? valor : mezclar(valor, siguiente, avance(s, [sale, llega])),
    inicio
  );

export const entre = (a: number, b: number, k: number) => a + (b - a) * k;
export const pasos = (s: number, inicio: number, paradas: readonly Parada<number>[]) =>
  recorrer(s, inicio, paradas, entre);
