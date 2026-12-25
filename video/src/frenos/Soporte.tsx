import { useMemo } from "react";
import { COLOR } from "../tema.ts";
import { unir } from "./formas.ts";
import { geometriaPerno, partesBrazoSoporte, partesNudo, partesPoste } from "./geometrias.ts";
import { Destapar } from "./Destapar.tsx";
import { Pieza } from "./Pieza.tsx";

/** Parte fija: sostiene al cáliper y nunca se mueve. Con `corte` = 1 solo lleva el brazo de abajo. */
export const Soporte: React.FC<{ corte?: number }> = ({ corte = 0 }) => {
  const abajo = useMemo(
    () => unir(...partesBrazoSoporte(-1), ...partesNudo(), ...partesPoste()),
    []
  );
  const arriba = useMemo(() => unir(...partesBrazoSoporte(1)), []);
  const [pernoAbajo, pernoArriba] = useMemo(() => [geometriaPerno(-1), geometriaPerno(1)], []);
  return (
    <>
      <Pieza geometry={abajo} color={COLOR.bordeFuerte} />
      <Pieza geometry={pernoAbajo} color={COLOR.cal} />
      <Destapar corte={corte}>
        <Pieza geometry={arriba} color={COLOR.bordeFuerte} />
        <Pieza geometry={pernoArriba} color={COLOR.cal} />
      </Destapar>
    </>
  );
};
