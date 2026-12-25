import { Easing } from "remotion";
import { LLANTA } from "./frenos/medidas.ts";

/** Dónde van en la escena las piezas que no son parte del freno. */

export const LUGAR_PEDAL = [1.76, 0, 0.06] as const;
export const BASE_PEDAL = {
  centro: [LUGAR_PEDAL[0] + 0.02, LUGAR_PEDAL[2]] as [number, number],
  medida: [1.2, 0.85] as [number, number],
};

/** Lugar en X de una tuerca: 0 apretada, 1 fuera. */
export const lugarDeTuerca = (avance: number) =>
  LLANTA.rin.apoyo + LLANTA.rin.plato + 0.002 + avance * 1.5;

/** Cuánto se ha levantado la mitad de arriba del cáliper; `corte` va de 0 a 1. */
export const alturaDestapada = (corte: number) => 0.75 * Easing.inOut(Easing.sin)(corte);

/** Lugares en X del disco normal y el delgado, y de los tres discos juntos. */
export const JUNTOS = [-0.75, 0.75] as const;
export const FILA = [-1.7, 0, 1.7] as const;
