import type { ReactNode } from "react";
import type { Vista } from "./camara.ts";
import { SOMBRA_FRENO, type Sombra } from "./luces.ts";
import type { DatosToma, Parte } from "./revelado.ts";

type Props = Partial<Parte> & { vista: Vista; sombra?: Sombra; children: ReactNode };

/** Una toma: su propia escena, su encuadre y sus sombras. */
export const Toma: React.FC<Props> = ({
  desde = 0,
  hasta = 1,
  vista,
  sombra = SOMBRA_FRENO,
  children,
}) => {
  const toma: DatosToma = { desde, hasta, vista, sombra };
  return hasta > desde ? <group userData={{ toma }}>{children}</group> : null;
};

/** Aparece o desaparece poco a poco lo que lleva dentro. `cuanto` va de 0 a 1. */
export const Fundido: React.FC<{ cuanto: number; children: ReactNode }> = ({
  cuanto,
  children,
}) => {
  const parte: Parte = { desde: 0, hasta: cuanto };
  return cuanto > 0 ? <group userData={{ parte }}>{children}</group> : null;
};
