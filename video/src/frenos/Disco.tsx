import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import { partesCampana, partesDisco, partesMaza, type Desgaste } from "./geometrias.ts";
import { DISCO } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

type Props = Partial<Desgaste> & {
  /** Vuelta del disco, en radianes. */
  giro: number;
  /** false: el disco solo, sin maza ni birlos. */
  conMaza?: boolean;
};

/** Disco ventilado con su maza y sus 5 birlos: todo gira junto. */
export const Disco: React.FC<Props> = ({
  giro,
  grosor = DISCO.grosor,
  surcos = 0,
  rectificado,
  conMaza = true,
}) => {
  const { desde = 0, hasta = 0, grosor: final = grosor } = rectificado ?? {};
  const friccion = useMemo(
    () => unir(...partesDisco({ grosor, surcos, rectificado: { desde, hasta, grosor: final } })),
    [grosor, surcos, desde, hasta, final]
  );
  const campana = useMemo(() => unir(...partesCampana(grosor)), [grosor]);
  const maza = useMemo(() => unir(...partesMaza()), []);
  return (
    <group rotation-x={-giro}>
      <Pieza geometry={friccion} color={COLOR.cal} aspereza={0.5} />
      <Pieza geometry={campana} color={COLOR.campana} aspereza={0.5} />
      {conMaza ? <Pieza geometry={maza} color={COLOR.bordeFuerte} /> : null}
    </group>
  );
};
