import { Placa } from "./Placa.tsx";
import { Luz, type Foco } from "./Tablero.tsx";
import type { Trazo } from "./trazos.ts";
import { COLOR } from "../tema.ts";

const GRUESO = 0.42;

/** Un testigo solo, en grande: una ficha parada sobre Y = 0 que mira hacia +Z. */
export const Ficha: React.FC<{
  dibujo: readonly Trazo[];
  foco: Foco;
  prendido?: number;
  medida?: number;
}> = ({ dibujo, foco, prendido = 1, medida = 2.4 }) => (
  <group position={[0, medida / 2, 0]}>
    <Placa
      medida={[medida, medida]}
      radio={0.42}
      grueso={GRUESO}
      position-z={-GRUESO}
      color={COLOR.principal}
    />
    <Placa
      medida={[medida - 0.3, medida - 0.3]}
      radio={0.32}
      grueso={0.05}
      position-z={-0.02}
      color={COLOR.tinta}
    />
    <group position-z={0.036}>
      <Luz dibujo={dibujo} foco={foco} medida={medida * 0.74} prendido={prendido} />
    </group>
  </group>
);
