import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { buscarPieza, type PiezaId, type Vista } from "./contenido";

/** Lejos y con poco ángulo, como en los videos: así nunca se mete al carro al girar. */
export const DISTANCIA = 90;
export const ELEVACION = { minima: 6, maxima: 60 };
export const DURACION = 0.6; // segundos de un cambio de vista

/** Desde dónde se mira. Los ángulos van en grados; azimut 0 es de frente al carro. */
export type Encuadre = {
  objetivo: readonly [x: number, y: number, z: number];
  /** Lo que tiene que caber, gire como gire: de lado a lado y de abajo a arriba. */
  largo: number;
  alto: number;
  azimut: number;
  elevacion: number;
};

const CARRO: Encuadre = {
  objetivo: [2.2, 7, 0],
  largo: 37,
  alto: 16,
  azimut: 35,
  elevacion: 20,
};
const MOTOR: Encuadre = {
  objetivo: [13.2, 6.35, 0.1], // un poco arriba del motor: deja lugar al letrero de la pieza
  largo: 10.6,
  alto: 8,
  azimut: -25,
  elevacion: 18,
};

/** El mismo ángulo, contado para llegar por el camino más corto desde `cerca`. */
const porElCaminoCorto = (azimut: number, cerca: number) =>
  azimut + 360 * Math.round((cerca - azimut) / 360);

const seAlcanzaAVer = (id: PiezaId, azimut: number) => {
  const { desde, hasta } = buscarPieza(id)!.seVe;
  return MathUtils.euclideanModulo(azimut - desde, 360) <= hasta - desde;
};

/** A dónde va la cámara. `antes` es el encuadre del que viene; sin él, es la primera vez. */
export const encuadrar = (
  vista: Vista,
  pieza: PiezaId | null,
  antes?: { vista: Vista; encuadre: Encuadre }
): Encuadre => {
  const base = vista === "motor" ? MOTOR : CARRO;
  const { azimut, elevacion } = antes?.vista === vista ? antes.encuadre : base;
  const mejor = pieza && !seAlcanzaAVer(pieza, azimut) ? buscarPieza(pieza)!.seVe.mejor : azimut;
  return { ...base, elevacion, azimut: porElCaminoCorto(mejor, antes?.encuadre.azimut ?? mejor) };
};

export const mezclar = (a: Encuadre, b: Encuadre, k: number): Encuadre => {
  const entre = (x: number, y: number) => x + (y - x) * k;
  return {
    objetivo: [
      entre(a.objetivo[0], b.objetivo[0]),
      entre(a.objetivo[1], b.objetivo[1]),
      entre(a.objetivo[2], b.objetivo[2]),
    ],
    largo: entre(a.largo, b.largo),
    alto: entre(a.alto, b.alto),
    azimut: entre(a.azimut, b.azimut),
    elevacion: entre(a.elevacion, b.elevacion),
  };
};

const objetivo = new Vector3();
/** Pone la cámara y le da el acercamiento justo para que todo quepa en un cuadro de esta forma. */
export const acomodar = (camara: PerspectiveCamera, e: Encuadre, proporcion: number) => {
  const [inclina, gira] = [MathUtils.degToRad(e.elevacion), MathUtils.degToRad(e.azimut)];
  objetivo.set(...e.objetivo);
  camara.position
    .set(Math.cos(gira) * Math.cos(inclina), Math.sin(inclina), Math.sin(gira) * Math.cos(inclina))
    .multiplyScalar(DISTANCIA)
    .add(objetivo);
  camara.lookAt(objetivo);
  const deAlto = e.alto * Math.cos(inclina) + e.largo * Math.sin(inclina);
  const cabe = Math.max(deAlto, e.largo / proporcion);
  camara.fov = 2 * MathUtils.radToDeg(Math.atan(cabe / 2 / DISTANCIA));
  camara.aspect = proporcion;
  camara.updateProjectionMatrix();
  camara.updateMatrixWorld();
};
