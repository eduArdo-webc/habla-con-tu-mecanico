import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import { partesCampana, partesDisco, partesMaza } from "./geometrias.ts";
import { DISCO } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

type Props = {
  /** Vuelta del disco, en radianes. */
  giro: number;
  /** Grosor total. Con el desgaste baja por las dos caras; el canal de ventilación no cambia. */
  grosor?: number;
  /** Cuántos surcos tiene cada cara. */
  surcos?: number;
};

/** Disco ventilado con su maza y sus 5 birlos: todo gira junto. */
export const Disco: React.FC<Props> = ({ giro, grosor = DISCO.grosor, surcos = 0 }) => {
  const friccion = useMemo(() => unir(...partesDisco(grosor, surcos)), [grosor, surcos]);
  const campana = useMemo(() => unir(...partesCampana(grosor)), [grosor]);
  const maza = useMemo(() => unir(...partesMaza()), []);
  return (
    <group rotation-x={-giro}>
      <Pieza geometry={friccion} color={COLOR.cal} aspereza={0.5} />
      <Pieza geometry={campana} color={COLOR.campana} aspereza={0.5} />
      <Pieza geometry={maza} color={COLOR.bordeFuerte} />
    </group>
  );
};
