import { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { COLOR } from "../tema.ts";
import { caraDelCorte } from "./formas.ts";
import { BASE } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

const FILO = 0.1;

type Props = { centro: [x: number, z: number]; medida: [x: number, z: number] };

/** Base añil con orilla blanca. */
export const Base: React.FC<Props> = ({ centro, medida }) => {
  const [ancho, fondo] = medida;
  const partes = useMemo(() => {
    const x = ancho / 2 - 0.03;
    const z = fondo / 2 - 0.03;
    return {
      cuerpo: new RoundedBoxGeometry(ancho, BASE.alto, fondo, 5, 0.04).translate(
        0,
        BASE.arriba - 0.012 - BASE.alto / 2,
        0
      ),
      filo: new RoundedBoxGeometry(ancho + 0.012, FILO, fondo + 0.012, 5, 0.04).translate(
        0,
        BASE.arriba - 0.002 - FILO / 2,
        0
      ),
      cubierta: caraDelCorte([
        [-x, -z, 0.04],
        [x, -z, 0.04],
        [x, z, 0.04],
        [-x, z, 0.04],
      ]).translate(0, BASE.arriba, 0),
    };
  }, [ancho, fondo]);
  return (
    <group position={[centro[0], 0, centro[1]]}>
      <Pieza geometry={partes.cuerpo} color={COLOR.principalFuerte} />
      <Pieza geometry={partes.filo} color={COLOR.cal} />
      <Pieza geometry={partes.cubierta} color={COLOR.principalFuerte} />
    </group>
  );
};
