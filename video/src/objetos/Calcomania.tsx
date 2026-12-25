import type { ThreeElements } from "@react-three/fiber";
import { useMemo } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute } from "three";
import { calcomania, type Trazo } from "./trazos.ts";

type Props = Omit<ThreeElements["mesh"], "geometry"> & {
  dibujo: readonly Trazo[];
  color: string;
  /** Encendida: brilla con su propio color, sin que la toquen las sombras. */
  luz?: boolean;
};

/** Dibujo plano pegado sobre una cara que mira hacia +Z. Mide 1 × 1; se agranda con `scale`. */
export const Calcomania: React.FC<Props> = ({ dibujo, color, luz = false, ...resto }) => {
  const geometria = useMemo(() => calcomania(dibujo), [dibujo]);
  return (
    <mesh geometry={geometria} receiveShadow={!luz} {...resto}>
      {luz ? (
        <meshBasicMaterial color={color} />
      ) : (
        <meshStandardMaterial color={color} roughness={0.7} metalness={0} />
      )}
    </mesh>
  );
};

const ANILLOS = 24;
const GAJOS = 64;

/** Disco que se apaga del centro (1) a la orilla (0). */
const geometriaHalo = (() => {
  const posiciones: number[] = [];
  const colores: number[] = [];
  const poner = (anillo: number, gajo: number) => {
    const [r, t] = [anillo / ANILLOS, (gajo * 2 * Math.PI) / GAJOS];
    posiciones.push(r * Math.cos(t), r * Math.sin(t), 0);
    const fuerza = (1 - r * r) ** 2;
    colores.push(fuerza, fuerza, fuerza);
  };
  for (let i = 0; i < ANILLOS; i++) {
    for (let k = 0; k < GAJOS; k++) {
      for (const [a, b] of [
        [i, k],
        [i + 1, k],
        [i + 1, k + 1],
        [i, k],
        [i + 1, k + 1],
        [i, k + 1],
      ]) {
        poner(a, b);
      }
    }
  }
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(posiciones, 3))
    .setAttribute("color", new Float32BufferAttribute(colores, 3));
})();

/** Resplandor de una luz encendida: suma su color a lo que tiene detrás. */
export const Halo: React.FC<Omit<ThreeElements["mesh"], "geometry"> & { color: string }> = ({
  color,
  ...resto
}) => (
  <mesh geometry={geometriaHalo} renderOrder={1} {...resto}>
    <meshBasicMaterial
      color={color}
      vertexColors
      transparent
      depthWrite={false}
      blending={AdditiveBlending}
    />
  </mesh>
);
