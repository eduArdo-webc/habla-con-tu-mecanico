import { ExtrudeGeometry, type Shape } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { suavizar, tornear } from "../frenos/formas.ts";

/** Bloque de orillas redondas, centrado en el origen. */
export const bloque = (x: number, y: number, z: number, radio = 0.08) =>
  new RoundedBoxGeometry(x, y, z, 5, radio);

/** Extruye una forma con hoyos de `desde` a `hasta`, con las orillas suaves. */
export const extruirForma = (forma: Shape, desde: number, hasta: number, bisel: number) =>
  suavizar(
    new ExtrudeGeometry(forma, {
      depth: hasta - desde - 2 * bisel,
      bevelThickness: bisel,
      bevelSize: bisel,
      bevelOffset: -bisel,
      bevelSegments: 4,
    }).translate(0, 0, desde + bisel)
  );

/** Pieza redonda parada: gira un perfil [altura, radio] alrededor del eje Y. */
export const parada = (...datos: Parameters<typeof tornear>) =>
  tornear(...datos).rotateZ(Math.PI / 2);
