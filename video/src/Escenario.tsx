import { ThreeCanvas } from "@remotion/three";
import type { ReactNode } from "react";
import { camara } from "./camara.ts";
import { luces } from "./luces.ts";
import { crearDibujante } from "./revelado.ts";
import { ALTO, ANCHO, COLOR } from "./tema.ts";

/** Lienzo 3D con las luces de estudio; adentro van una o más tomas. */
export const Escenario: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ThreeCanvas
    width={ANCHO}
    height={ALTO}
    camera={camara}
    shadows="percentage"
    flat
    dpr={1}
    gl={crearDibujante}
  >
    <color attach="background" args={[COLOR.fondo]} />
    <primitive object={luces} />
    {children}
  </ThreeCanvas>
);
