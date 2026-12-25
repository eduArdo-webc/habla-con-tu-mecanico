import type { ThreeElements } from "@react-three/fiber";
import type { ReactNode } from "react";
import { COLOR } from "../tema.ts";
import { Placa } from "./Placa.tsx";

const MARCO = 0.1; // orilla del celular alrededor de la pantalla
const GRUESO = 0.2;

type Props = Omit<ThreeElements["group"], "children"> & {
  medida: readonly [ancho: number, alto: number];
  /** Lo que se ve en la pantalla: Z = 0 es el vidrio y el origen, su centro. */
  children?: ReactNode;
};

/** Celular sin marca. Mira hacia +Z y su espalda queda en Z = 0; el origen es el centro. */
export const Celular: React.FC<Props> = ({ medida: [ancho, alto], children, ...resto }) => (
  <group {...resto}>
    <Placa medida={[ancho, alto]} radio={0.24} grueso={GRUESO} color={COLOR.principal} />
    <Placa
      medida={[ancho - MARCO * 2, alto - MARCO * 2]}
      radio={0.16}
      color={COLOR.cal}
      position-z={GRUESO + 0.002}
      aspereza={0.5}
    />
    <group position-z={GRUESO + 0.006}>{children}</group>
  </group>
);
