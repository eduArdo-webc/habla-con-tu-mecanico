import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import {
  geometriaPernoPedal,
  geometriaZapata,
  partesBrazo,
  partesPostePedal,
  partesRayas,
} from "./geometrias.ts";
import { PEDAL } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

/** Pedal colgante: gira sobre su perno de arriba. `avance` va de 0 (suelto) a 1 (pisado). */
export const Pedal: React.FC<{ avance: number }> = ({ avance }) => {
  const poste = useMemo(() => unir(...partesPostePedal()), []);
  const perno = useMemo(geometriaPernoPedal, []);
  const brazo = useMemo(() => unir(...partesBrazo()), []);
  const zapata = useMemo(geometriaZapata, []);
  const rayas = useMemo(() => unir(...partesRayas()), []);
  return (
    <group position-y={PEDAL.altura}>
      <Pieza geometry={poste} color={COLOR.bordeFuerte} />
      <Pieza geometry={perno} color={COLOR.cal} />
      <group rotation-z={-avance * PEDAL.recorrido}>
        <Pieza geometry={brazo} color={COLOR.cal} aspereza={0.5} />
        <Pieza geometry={zapata} color={COLOR.principal} />
        <Pieza geometry={rayas} color={COLOR.corte} />
      </group>
    </group>
  );
};
