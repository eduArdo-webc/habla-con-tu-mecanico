import { PerspectiveCamera, Vector3 } from "three";
import { ALTO, ANCHO } from "./tema.ts";

const AZIMUT = (60 * Math.PI) / 180;
const ELEVACION = (27 * Math.PI) / 180;
const DISTANCIA = 11;
const OBJETIVO = new Vector3(-0.1, 0.06, 0.27);

/** Dirección del centro de la escena hacia la cámara. */
export const HACIA_CAMARA = new Vector3(
  Math.cos(ELEVACION) * Math.cos(AZIMUT),
  Math.sin(ELEVACION),
  Math.cos(ELEVACION) * Math.sin(AZIMUT)
);

/**
 * Cámara fija. Mira igual que el boceto aprobado; solo se aleja un poco y se
 * recorre la imagen (en píxeles) para dejarle lugar al pedal.
 */
export const camara = new PerspectiveCamera(27.26, ANCHO / ALTO, 5, 40);
camara.position.copy(OBJETIVO).addScaledVector(HACIA_CAMARA, DISTANCIA);
camara.lookAt(OBJETIVO);
camara.zoom = 0.925;
camara.updateMatrixWorld();

/** Recorre la imagen. Los valores extra (menores a un pixel) sirven para suavizar las orillas. */
export const encuadrar = (dx: number, dy: number) =>
  camara.setViewOffset(ANCHO, ALTO, 94 + dx, 36 + dy, ANCHO, ALTO);
encuadrar(0, 0);

/** Lugar en la imagen (en píxeles) de un punto de la escena. */
export const enPantalla = (x: number, y: number, z: number): [number, number] => {
  const p = new Vector3(x, y, z).project(camara);
  return [((p.x + 1) / 2) * ANCHO, ((1 - p.y) / 2) * ALTO];
};
