import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { ALTO, ANCHO } from "./tema.ts";

/** Encuadre: a dónde mira la cámara, desde dónde, y cuántos pixeles se recorre la imagen. */
export type Vista = {
  objetivo: readonly [number, number, number];
  azimut: number;
  elevacion: number;
  distancia: number;
  zoom: number;
  dx: number;
  dy: number;
};

/** Encuadre aprobado del freno, con lugar para el pedal a la derecha. */
export const VISTA_FRENO: Vista = {
  objetivo: [-0.1, 0.06, 0.27],
  azimut: 60,
  elevacion: 27,
  distancia: 11,
  zoom: 0.925,
  dx: 94,
  dy: 36,
};

/** Dirección del centro de la escena hacia la cámara. */
export const haciaCamara = ({ azimut, elevacion }: Vista) =>
  new Vector3().setFromSphericalCoords(
    1,
    MathUtils.degToRad(90 - elevacion),
    MathUtils.degToRad(90 - azimut)
  );

export const camara = new PerspectiveCamera(27.26, ANCHO / ALTO, 3, 150);

/** Acomoda la cámara. Los valores extra (menores a un pixel) sirven para suavizar las orillas. */
export const mirar = (vista: Vista, extraX = 0, extraY = 0) => {
  const objetivo = new Vector3(...vista.objetivo);
  camara.position.copy(objetivo).addScaledVector(haciaCamara(vista), vista.distancia);
  camara.lookAt(objetivo);
  camara.updateMatrixWorld();
  camara.zoom = vista.zoom;
  camara.setViewOffset(ANCHO, ALTO, vista.dx + extraX, vista.dy + extraY, ANCHO, ALTO);
  return camara;
};

/** Encuadre intermedio entre dos vistas; `k` va de 0 a 1. */
export const mezclarVistas = (a: Vista, b: Vista, k: number): Vista => {
  const entre = (x: number, y: number) => x + (y - x) * k;
  return {
    objetivo: [
      entre(a.objetivo[0], b.objetivo[0]),
      entre(a.objetivo[1], b.objetivo[1]),
      entre(a.objetivo[2], b.objetivo[2]),
    ],
    azimut: entre(a.azimut, b.azimut),
    elevacion: entre(a.elevacion, b.elevacion),
    distancia: entre(a.distancia, b.distancia),
    zoom: entre(a.zoom, b.zoom),
    dx: entre(a.dx, b.dx),
    dy: entre(a.dy, b.dy),
  };
};

/** Lugar en la imagen (en píxeles) de un punto de la escena. */
export const enPantalla = (
  vista: Vista,
  [x, y, z]: readonly [number, number, number]
): [number, number] => {
  const p = new Vector3(x, y, z).project(mirar(vista));
  return [((p.x + 1) / 2) * ANCHO, ((1 - p.y) / 2) * ALTO];
};
