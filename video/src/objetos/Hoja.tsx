import { useMemo, type ReactNode } from "react";
import { ShapeGeometry, Shape } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { contorno } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";

/**
 * Hoja de cotización acostada: X va a lo ancho y Z de la cabecera hacia abajo de la hoja.
 * Está partida en bloques de papel grueso que se pueden separar o levantar.
 */
export const GRUESO_PAPEL = 0.14;

type Bloque = {
  /** Orillas de arriba y de abajo del bloque, a lo largo de Z. */
  tramo: readonly [desde: number, hasta: number];
  ancho: number;
  /** Cuánto se levanta sobre la mesa. */
  alza?: number;
  color?: string;
  /** Lo que lleva encima. Su Y = 0 es la cara del papel y su Z = 0 la orilla de arriba. */
  children?: ReactNode;
};

/** Un pedazo de la hoja. Si se levanta, crece hacia abajo para no quedar flotando. */
export const BloqueHoja: React.FC<Bloque> = ({
  tramo: [desde, hasta],
  ancho,
  alza = 0,
  color = COLOR.cal,
  children,
}) => {
  const alto = GRUESO_PAPEL + alza;
  const papel = useMemo(
    () => new RoundedBoxGeometry(ancho, alto, hasta - desde, 5, 0.05),
    [ancho, alto, desde, hasta]
  );
  return (
    <group position={[0, 0, desde]}>
      <Pieza geometry={papel} color={color} position={[0, alto / 2, (hasta - desde) / 2]} />
      <group position-y={alto + 0.004}>{children}</group>
    </group>
  );
};

type Barra = {
  /** Orilla izquierda y centro del renglón. */
  en: readonly [x: number, z: number];
  largo: number;
  alto?: number;
  color: string;
  radio?: number;
  /** Va encima de otra barra. */
  encima?: boolean;
};

/** Renglón de texto dibujado como barra: no hay letras chiquitas que no se puedan leer. */
export const Barra: React.FC<Barra> = ({
  en,
  largo,
  alto = 0.13,
  color,
  radio = alto / 2.05,
  encima = false,
}) => {
  const forma = useMemo(() => {
    const y = alto / 2;
    return new ShapeGeometry(
      new Shape(
        contorno([
          [0, -y, radio],
          [largo, -y, radio],
          [largo, y, radio],
          [0, y, radio],
        ])
      )
    );
  }, [largo, alto, radio]);
  return (
    <mesh
      geometry={forma}
      position={[en[0], encima ? 0.004 : 0, en[1]]}
      rotation-x={-Math.PI / 2}
      receiveShadow
    >
      <meshStandardMaterial color={color} roughness={0.7} metalness={0} />
    </mesh>
  );
};
