import type { ReactNode } from "react";
import { Easing, interpolate } from "remotion";
import { alturaDestapada } from "../lugares.ts";
import { Fundido } from "../Toma.tsx";

const opciones = {
  easing: Easing.inOut(Easing.sin),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Mitad de arriba de una pieza cortada: se levanta y se desvanece mientras `corte` va de 0 a 1. */
export const Destapar: React.FC<{ corte: number; children: ReactNode }> = ({ corte, children }) => (
  <Fundido cuanto={interpolate(corte, [0.35, 1], [1, 0], opciones)}>
    <group position-y={alturaDestapada(corte)}>{children}</group>
  </Fundido>
);
