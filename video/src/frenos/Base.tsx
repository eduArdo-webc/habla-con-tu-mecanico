import { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { COLOR } from "../tema.ts";
import { caraDelCorte } from "./formas.ts";
import { BASE } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

const FILO = 0.1;

type Props = {
  centro: [x: number, z: number];
  medida: [x: number, z: number];
  /** Altura de la cubierta. */
  arriba?: number;
};

/** Base añil con orilla blanca. */
export const Base: React.FC<Props> = ({ centro, medida, arriba = BASE.arriba }) => {
  const [ancho, fondo] = medida;
  const partes = useMemo(() => {
    const x = ancho / 2 - 0.03;
    const z = fondo / 2 - 0.03;
    const bloque = (extra: number, alto: number, y: number) =>
      new RoundedBoxGeometry(ancho + extra, alto, fondo + extra, 5, 0.04).translate(0, y, 0);
    return {
      cuerpo: bloque(0, BASE.alto, -0.012 - BASE.alto / 2),
      filo: bloque(0.012, FILO, -0.002 - FILO / 2),
      cubierta: caraDelCorte([
        [-x, -z, 0.04],
        [x, -z, 0.04],
        [x, z, 0.04],
        [-x, z, 0.04],
      ]),
    };
  }, [ancho, fondo]);
  return (
    <group position={[centro[0], arriba, centro[1]]}>
      <Pieza geometry={partes.cuerpo} color={COLOR.principalFuerte} />
      <Pieza geometry={partes.filo} color={COLOR.cal} />
      <Pieza geometry={partes.cubierta} color={COLOR.principalFuerte} />
    </group>
  );
};

/** Piso del color del fondo: solo se notan las sombras. */
export const Piso: React.FC<{ arriba?: number }> = ({ arriba = BASE.arriba }) => (
  <mesh rotation-x={-Math.PI / 2} position-y={arriba - BASE.alto} receiveShadow>
    <planeGeometry args={[260, 260]} />
    <meshLambertMaterial color={COLOR.fondo} />
  </mesh>
);
