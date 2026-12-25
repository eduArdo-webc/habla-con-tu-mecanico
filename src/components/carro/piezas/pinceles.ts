import type { BufferGeometry } from "three";
import { unir } from "./formas";

/** Colores de la maqueta: los mismos de src/app/globals.css y de los videos de las lecciones. */
export const COLOR = {
  principal: "#2D1C7B",
  principalFuerte: "#1A0F52",
  acento: "#F5A8CC", // solo para la pasta de la balata
  blanco: "#FFFFFF",
  bordeFuerte: "#836D8A",
  // Mezclas de "principal" con blanco: la cara del corte y los líquidos
  corte: "#B0A2E2",
  liquido: "#6048C4",
  campana: "#EFE6EF",
  tinta: "#211433", // hule
  rin: "#E9DFEC",
} as const;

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
/** Los demás sistemas: lila claro. */
export const APAGADO: Paleta = {
  cuerpo: "#DACBEA",
  tapa: "#CDBBE2",
  detalle: "#EBE1F4",
  oscuro: "#BDAAD3",
  hule: "#A48FC0",
  pasta: "#F3CFE0",
};
/** Llantas del carro. */
export const DE_LLANTA: Paleta = { ...NATURAL, detalle: COLOR.rin };
/** Aceite nuevo, del color de los líquidos del curso; con NATURAL se ve oscuro, como aceite usado. */
export const ACEITE_NUEVO: Paleta = { ...NATURAL, hule: COLOR.liquido };

/** Hace algo la primera vez que se pide y luego lo recuerda. */
export const unaVez = <T>(hacer: () => T) => {
  let hecho: { valor: T } | undefined;
  return () => (hecho ??= { valor: hacer() }).valor;
};

/** Hace la lista una sola vez y une las formas del mismo color. */
export const lista = (hacer: () => [Pincel, ...BufferGeometry[][]][]) =>
  unaVez(() =>
    hacer().map(([pincel, ...grupos]): Trozo => ({ pincel, forma: unir(...grupos.flat()) }))
  );
