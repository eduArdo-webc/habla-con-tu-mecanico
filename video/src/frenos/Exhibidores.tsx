import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import {
  geometriaCuna,
  geometriaCunaBalata,
  geometriaBuril,
  geometriaMordaza,
  partesCabezal,
  partesPoste,
} from "./geometrias.ts";
import { Pieza } from "./Pieza.tsx";

/** Poste solo, para enseñar un disco sin el resto del freno. */
export const Poste: React.FC = () => {
  const poste = useMemo(() => unir(...partesPoste()), []);
  return <Pieza geometry={poste} color={COLOR.bordeFuerte} />;
};

/** Cuna donde se para un disco o una balata. */
export const Cuna: React.FC<{ para: "disco" | "balata" }> = ({ para }) => {
  const cuna = useMemo(para === "disco" ? geometriaCuna : geometriaCunaBalata, [para]);
  return <Pieza geometry={cuna} color={COLOR.bordeFuerte} />;
};

type Props = {
  /** Distancia del eje a la punta de los buriles. */
  radio: number;
  /** Cuánto se separa cada mordaza de su lugar de corte. */
  apertura: number;
  /** Grosor al que deja el disco. */
  grosor: number;
};

/** Herramienta para rectificar: abierta no toca el disco; cerrada corta las dos caras a la vez. */
export const Rectificadora: React.FC<Props> = ({ radio, apertura, grosor }) => {
  const cabezal = useMemo(() => unir(...partesCabezal()), []);
  const mordazas = useMemo(
    () =>
      ([1, -1] as const).map((lado) => ({
        lado,
        brazo: geometriaMordaza(grosor / 2, lado),
        buril: geometriaBuril(grosor / 2, lado),
      })),
    [grosor]
  );
  return (
    <group position-z={radio}>
      <Pieza geometry={cabezal} color={COLOR.principal} />
      {mordazas.map(({ lado, brazo, buril }) => (
        <group key={lado} position-x={lado * apertura}>
          <Pieza geometry={brazo} color={COLOR.principal} />
          <Pieza geometry={buril} color={COLOR.corte} />
        </group>
      ))}
    </group>
  );
};
