import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import { partesPasta, partesPlaca } from "./geometrias.ts";
import { BALATA } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

type Props = {
  lado: "interior" | "exterior";
  /** Distancia del centro del disco a la cara de la pasta. */
  distancia: number;
  /** Grosor de la pasta: 0.10 nueva, 0.03 gastada. La placa no cambia. */
  pasta?: number;
};

export const Balata: React.FC<Props> = ({ lado, distancia, pasta = BALATA.pasta }) => {
  const friccion = useMemo(() => unir(...partesPasta(pasta)), [pasta]);
  const placa = useMemo(() => unir(...partesPlaca(pasta)), [pasta]);
  return (
    // La interior es la misma pieza, volteada para que la pasta mire al disco
    <group rotation-z={lado === "interior" ? Math.PI : 0}>
      <group position-x={distancia}>
        <Pieza geometry={friccion} color={COLOR.acento} aspereza={0.8} />
        <Pieza geometry={placa} color={COLOR.principalFuerte} />
      </group>
    </group>
  );
};
