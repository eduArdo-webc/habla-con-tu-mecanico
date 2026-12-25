import { Pintado } from "../carro/Pintura.tsx";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { COLOR } from "../tema.ts";
import { ACEITE_NUEVO, BOCA, garrafa, GOTA, LUGAR_GOTA, tapaGarrafa } from "./botes.ts";

/** Garrafa de aceite sin marca: solo lleva una gota. */
export const Garrafa: React.FC<{ tapada?: boolean }> = ({ tapada = false }) => (
  <>
    <Pintado trozos={garrafa()} paleta={ACEITE_NUEVO} />
    <Calcomania dibujo={GOTA} color={COLOR.principal} position={LUGAR_GOTA} scale={0.72} />
    {tapada ? (
      <group position={[BOCA[0], BOCA[1], 0]}>
        <Pintado trozos={tapaGarrafa()} paleta={ACEITE_NUEVO} />
      </group>
    ) : null}
  </>
);
