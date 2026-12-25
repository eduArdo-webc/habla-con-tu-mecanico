import type { BufferGeometry } from "three";
import { unir } from "../frenos/formas.ts";
import { COLOR } from "../tema.ts";

/** Pinceles: cada trozo dice qué papel tiene y el color sale de la paleta que se esté usando. */
export type Pincel = "cuerpo" | "tapa" | "detalle" | "oscuro" | "hule" | "pasta";
export type Trozo = { forma: BufferGeometry; pincel: Pincel };
export type Paleta = Record<Pincel, string>;

/** Colores de cerca, cuando el motor es el protagonista. */
export const NATURAL: Paleta = {
  cuerpo: COLOR.campana,
  tapa: COLOR.principal,
  detalle: COLOR.corte,
  oscuro: COLOR.bordeFuerte,
  hule: COLOR.tinta,
  pasta: COLOR.acento,
};
/** El sistema del que se está hablando: añil sólido. */
export const ENCENDIDO: Paleta = {
  cuerpo: COLOR.principal,
  tapa: "#45309F", // entre "principal" y "liquido"
  detalle: COLOR.corte,
  oscuro: COLOR.principalFuerte,
  hule: COLOR.tinta,
  pasta: COLOR.acento,
};
/** Banda y poleas cuando se explica qué mueven: oscuras, para que se sigan con la vista. */
export const POLEAS_OSCURAS: Paleta = { ...ENCENDIDO, detalle: ENCENDIDO.tapa };
/** Los demás sistemas: lila claro. */
export const APAGADO: Paleta = {
  cuerpo: "#DACBEA",
  tapa: "#CDBBE2",
  detalle: "#EBE1F4",
  oscuro: "#BDAAD3",
  hule: "#A48FC0",
  pasta: "#F3CFE0",
};

/** Hace la lista una sola vez y une las formas del mismo color. */
export const lista = (hacer: () => [Pincel, ...BufferGeometry[][]][]) => {
  let hecha: Trozo[] | undefined;
  return () =>
    (hecha ??= hacer().map(([pincel, ...grupos]) => ({ pincel, forma: unir(...grupos.flat()) })));
};
