import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { lugarDeTuerca } from "../lugares.ts";
import { Fundido } from "../Toma.tsx";
import { unir } from "./formas.ts";
import { geometriaRaya, geometriaTuerca, partesHule, partesRin } from "./geometrias.ts";
import { MAZA } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

type Props = {
  /** Vuelta de la llanta, en radianes: la misma que la del disco. */
  giro: number;
  /** Cuánto se ha recorrido hacia afuera, derecho por el eje. */
  salida?: number;
};

/** Hule y rin. Al quitarla solo se mueve a lo largo del eje. */
export const Llanta: React.FC<Props> = ({ giro, salida = 0 }) => {
  const hule = useMemo(() => unir(...partesHule()), []);
  const raya = useMemo(geometriaRaya, []);
  const rin = useMemo(() => unir(...partesRin()), []);
  return (
    <group rotation-x={-giro} position-x={salida}>
      <Pieza geometry={hule} color={COLOR.tinta} aspereza={0.8} />
      <Pieza geometry={raya} color={COLOR.cal} aspereza={0.8} />
      <Pieza geometry={rin} color={COLOR.rin} aspereza={0.5} />
    </group>
  );
};

type TuercasProps = {
  giro: number;
  /** Qué tan afuera va cada tuerca: 0 apretada, 1 fuera. */
  avances: number[];
};

/** Las 5 tuercas; salen girando y desaparecen al final. */
export const Tuercas: React.FC<TuercasProps> = ({ giro, avances }) => {
  const tuerca = useMemo(geometriaTuerca, []);
  const { distancia } = MAZA.birlos;
  return (
    <group rotation-x={-giro}>
      {avances.map((avance, i) => (
        <group key={i} rotation-x={(i * 2 * Math.PI) / avances.length}>
          <Fundido cuanto={Math.min(1, (1 - avance) * 4)}>
            <Pieza
              geometry={tuerca}
              color={COLOR.bordeFuerte}
              position={[lugarDeTuerca(avance), 0, distancia]}
              rotation-x={avance * 4 * Math.PI}
            />
          </Fundido>
        </group>
      ))}
    </group>
  );
};
