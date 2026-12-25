import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { Shape, ShapeGeometry, type BufferGeometry } from "three";
import { contorno, extruir, suavizar } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";

const cuadro = (ancho: number, alto: number, radio: number) => {
  const [x, y] = [ancho / 2, alto / 2];
  const r = Math.min(radio, Math.min(x, y) * 0.98);
  return contorno(
    [
      [-x, -y, r],
      [x, -y, r],
      [x, y, r],
      [-x, y, r],
    ],
    12
  );
};

const guardadas = new Map<string, BufferGeometry>();

/** Rectángulo de esquinas redondas que mira hacia +Z, con la espalda en Z = 0. */
export const geometriaPlaca = (ancho: number, alto: number, radio: number, grueso = 0) => {
  const clave = [ancho, alto, radio, grueso].join();
  const guardada = guardadas.get(clave);
  if (guardada) return guardada;
  const puntos = cuadro(ancho, alto, radio);
  const nueva = grueso
    ? suavizar(extruir(puntos, 0, grueso, Math.min(grueso * 0.35, 0.05)))
    : new ShapeGeometry(new Shape(puntos));
  guardadas.set(clave, nueva);
  return nueva;
};

type Props = Omit<ThreeElements["mesh"], "geometry"> & {
  medida: readonly [ancho: number, alto: number];
  color: string;
  radio?: number;
  /** 0: calcomanía sin grueso. */
  grueso?: number;
  aspereza?: number;
};

export const Placa: React.FC<Props> = ({ medida, radio = 0.1, grueso = 0, color, ...resto }) => {
  const [ancho, alto] = medida;
  const forma = useMemo(
    () => geometriaPlaca(ancho, alto, radio, grueso),
    [ancho, alto, radio, grueso]
  );
  return <Pieza geometry={forma} color={color} castShadow={grueso > 0} {...resto} />;
};
