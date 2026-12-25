import type { ThreeElements } from "@react-three/fiber";
import { TEXTO } from "../fuentes.ts";
import { escribir } from "./letras.ts";

type Props = ThreeElements["group"] & {
  texto: string;
  /** Tamaño de la letra, en unidades de la escena. */
  alto: number;
  color: string;
  letra?: string;
  ancla?: "izquierda" | "centro" | "derecha";
  /** Brilla con su propio color, como en una pantalla. */
  luz?: boolean;
};

/** Palabra pegada sobre una cara que mira hacia +Z. El renglón pasa por el origen. */
export const Palabra: React.FC<Props> = ({
  texto,
  alto,
  color,
  letra = TEXTO,
  ancla = "centro",
  luz = false,
  ...resto
}) => {
  const { imagen, ancho, alto: altoImagen, centro } = escribir(texto, letra);
  const x = { izquierda: ancho / 2 - 0.1, centro: 0, derecha: 0.1 - ancho / 2 }[ancla];
  const comunes = { color, alphaMap: imagen, transparent: true, depthWrite: false } as const;
  return (
    <group {...resto}>
      <mesh
        position={[x * alto, centro * alto, 0]}
        scale={[ancho * alto, altoImagen * alto, 1]}
        receiveShadow={!luz}
        renderOrder={2}
      >
        <planeGeometry args={[1, 1]} />
        {luz ? (
          <meshBasicMaterial {...comunes} />
        ) : (
          <meshStandardMaterial {...comunes} roughness={0.7} metalness={0} />
        )}
      </mesh>
    </group>
  );
};
