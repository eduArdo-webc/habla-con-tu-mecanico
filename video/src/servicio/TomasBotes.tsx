import { MathUtils } from "three";
import { Pintado } from "../carro/Pintura.tsx";
import { filtroAceite } from "../carro/trozos.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import type { Sombra } from "../luces.ts";
import { entre } from "../objetos/tiempo.ts";
import { Toma } from "../Toma.tsx";
import { ADITIVOS } from "./botes.ts";
import { Garrafa } from "./Garrafa.tsx";
import { estadoAditivos, estadoMenor } from "./guion.ts";
import { lugaresAditivos } from "./lugares.ts";

type Props = { s: number };
const SOMBRA: Sombra = { centro: [0, 1, 0], radio: 4.8 };
const GIRO = MathUtils.degToRad(28); // la mesa va un poco volteada hacia la cámara

/** Toma 2: el servicio menor es aceite y filtro. */
export const TomaMenor: React.FC<Props> = ({ s }) => {
  const { junta, vista } = estadoMenor(s);
  return (
    <Toma vista={vista} sombra={SOMBRA}>
      <Piso arriba={0} />
      <group rotation-y={GIRO}>
        <Base centro={[0, 0]} medida={[6, 3.6]} arriba={0} />
        <group position-x={entre(-1.75, -0.95, junta)} rotation-y={0.1}>
          <Garrafa tapada />
        </group>
        <group position={[entre(2.1, 1.2, junta), 0.02, 0.1]} rotation-z={Math.PI / 2}>
          <Pintado trozos={filtroAceite()} />
        </group>
      </group>
    </Toma>
  );
};

/** Toma 6: los tres aditivos se hacen a un lado y queda el aceite. */
export const TomaAditivos: React.FC<Props> = ({ s }) => {
  const { garrafa, botes } = lugaresAditivos(s);
  return (
    <Toma vista={estadoAditivos(s).vista} sombra={SOMBRA}>
      <Piso arriba={0} />
      <group rotation-y={GIRO}>
        <Base centro={[0.2, 0]} medida={[6.8, 3.8]} arriba={0} />
        <group position={garrafa} rotation-y={0.1}>
          <Garrafa tapada />
        </group>
        {ADITIVOS.map(({ trozos, paleta }, i) => (
          <group key={i} position={botes[i]} rotation-y={0.1}>
            <Pintado trozos={trozos()} paleta={paleta} />
          </group>
        ))}
      </group>
    </Toma>
  );
};
