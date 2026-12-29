import type { BufferGeometry } from "three";
import { unir } from "./formas";

/** Colores de la maqueta: salen de los de src/app/globals.css. */
export const COLOR = {
  principal: "#0B5F75",
  principalFuerte: "#083F4F",
  acento: "#E3B98F", // solo para la pasta de la balata
  blanco: "#FFFFFF",
  bordeFuerte: "#6B858F",
  // Mezclas de "principal" con blanco: la cara del corte y los líquidos
  corte: "#9CCBD8",
  liquido: "#2F8CA6",
  campana: "#E8F1F3",
  tinta: "#14262D", // hule
  rin: "#DFE9EC",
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
/** El sistema del que se está hablando: petróleo sólido. */
export const ENCENDIDO: Paleta = {
  cuerpo: COLOR.principal,
  tapa: "#2A7A90", // entre "principal" y "liquido"
  detalle: COLOR.corte,
  oscuro: COLOR.principalFuerte,
  hule: COLOR.tinta,
  pasta: COLOR.acento,
};
/** Los demás sistemas: petróleo claro. */
export const APAGADO: Paleta = {
  cuerpo: "#C4DDE4",
  tapa: "#B3D1DA",
  detalle: "#DCECF0",
  oscuro: "#9DC0CB",
  hule: "#7FA6B3",
  pasta: "#E9D3BD",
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
