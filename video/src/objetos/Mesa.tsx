import type { ReactNode } from "react";
import { MathUtils } from "three";
import type { Vista } from "../camara.ts";
import { Piso } from "../frenos/Base.tsx";
import { avance } from "../guion.ts";
import { COLOR } from "../tema.ts";
import { Placa } from "./Placa.tsx";

/** Se acerca muy despacio, para que la imagen no se quede quieta. */
export const acercar = (vista: Vista, s: number, desde: number, dura = 7): Vista => {
  const k = avance(s, [desde, desde + dura]);
  return { ...vista, azimut: vista.azimut + 3 * k, zoom: vista.zoom * (1 + 0.03 * k) };
};

/** La mesa se voltea hacia la luz, junto con la cámara, para que los frentes queden claros. */
export const HACIA_LUZ = 32;
export const Mesa: React.FC<{ children: ReactNode }> = ({ children }) => (
  <>
    <Piso arriba={0} />
    <group rotation-y={MathUtils.degToRad(HACIA_LUZ)}>{children}</group>
  </>
);

/** Bloque donde se apoya algo parado. */
export const Cuna: React.FC<{ x: number; z: number; ancho: number; alto?: number }> = ({
  x,
  z,
  ancho,
  alto = 0.3,
}) => (
  <Placa
    medida={[ancho, alto]}
    radio={0.08}
    grueso={0.62}
    position={[x, alto / 2, z - 0.36]}
    color={COLOR.bordeFuerte}
  />
);
