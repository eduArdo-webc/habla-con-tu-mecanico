import { useMemo } from "react";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import {
  geometriaOjo,
  geometriaResorte,
  geometriaVastago,
  partesBaseAmortiguador,
  partesTubo,
} from "./amortiguador.ts";

/** Base de amortiguador, en el lugar que ocupa cuando va montada. */
export const BaseAmortiguador: React.FC = () => {
  const base = useMemo(() => unir(...partesBaseAmortiguador()), []);
  return <Pieza geometry={base} color={COLOR.bordeFuerte} />;
};

/** Amortiguador con su resorte, acostado sobre el eje X. */
export const Amortiguador: React.FC<{ conBase?: boolean }> = ({ conBase = true }) => {
  const g = useMemo(
    () => ({
      tubo: unir(...partesTubo()),
      ojo: geometriaOjo(),
      vastago: geometriaVastago(),
      resorte: geometriaResorte(),
    }),
    []
  );
  return (
    <>
      <Pieza geometry={g.tubo} color={COLOR.principal} />
      <Pieza geometry={g.ojo} color={COLOR.principal} />
      <Pieza geometry={g.vastago} color={COLOR.cal} />
      <Pieza geometry={g.resorte} color={COLOR.cal} />
      {conBase ? <BaseAmortiguador /> : null}
    </>
  );
};
