import type { ThreeElements } from "@react-three/fiber";
import type { BufferGeometry } from "three";

type Props = ThreeElements["mesh"] & {
  geometry: BufferGeometry;
  color: string;
  aspereza?: number;
};

/** Pieza de maqueta: pintura mate que da y recibe sombra. */
export const Pieza: React.FC<Props> = ({ color, aspereza = 0.62, ...resto }) => (
  <mesh castShadow receiveShadow {...resto}>
    <meshStandardMaterial color={color} roughness={aspereza} metalness={0} />
  </mesh>
);
