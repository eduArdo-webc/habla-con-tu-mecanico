/**
 * Qué tan finas salen las curvas de todo el carro. Es el único lugar donde se decide el peso del 3D:
 * con números más grandes hay menos triángulos y las orillas se notan más quebradas.
 * Todo va en unidades de la escena (1 = 100 mm).
 */
export const DETALLE = {
  /** Cuánto se puede apartar un círculo de su versión con lados rectos. */
  redondo: 0.0025,
  /** Lo mismo para las orillas redondeadas, que son chicas y se suavizan con la luz. */
  esquina: 0.012,
  /** Tamaño de cada cuadrito de la carrocería. */
  piel: 0.25,
  /** Lo mismo para su contorno, que solo se ve como una línea de un color. */
  contorno: 0.4,
  /** Largo de cada tramo de una manguera. */
  tramo: 0.2,
} as const;

/** Lados que necesita un círculo de este radio para verse redondo. */
export const vueltas = (radio: number) => {
  const lados = Math.PI / Math.acos(1 - Math.min(0.3, DETALLE.redondo / radio));
  return Math.max(8, Math.ceil(lados / 2) * 2);
};

/** Tramos en los que se parte una esquina de este radio que da vuelta `angulo`. */
export const pasosEsquina = (radio: number, angulo: number) => {
  const tramo = 2 * Math.acos(1 - Math.min(0.3, DETALLE.esquina / radio));
  return Math.max(1, Math.ceil(Math.abs(angulo) / tramo - 0.02));
};
