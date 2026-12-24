import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import { partesPernos, partesPoste, partesSoporte } from "./geometrias.ts";
import { Pieza } from "./Pieza.tsx";

/** Parte fija: sostiene al cáliper y nunca se mueve. Con `corte` solo lleva el brazo de abajo. */
export const Soporte: React.FC<{ corte?: boolean }> = ({ corte = false }) => {
  const soporte = useMemo(() => unir(...partesSoporte(corte), ...partesPoste()), [corte]);
  const pernos = useMemo(() => unir(...partesPernos(corte)), [corte]);
  return (
    <>
      <Pieza geometry={soporte} color={COLOR.bordeFuerte} />
      <Pieza geometry={pernos} color={COLOR.cal} />
    </>
  );
};
