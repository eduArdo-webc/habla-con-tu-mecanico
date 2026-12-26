import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { buscarPieza, type Acercamiento, type PiezaId, type Vista } from "./contenido";

/** Lejos y con poco ángulo, como en los videos: así nunca se mete al carro al girar. */
export const DISTANCIA = 90;
export const ELEVACION = { minima: 6, maxima: 60 };
export const DURACION = 0.6; // segundos de un cambio de vista

/** Desde dónde se mira. Los ángulos van en grados; azimut 0 es de frente al carro. */
export type Encuadre = Acercamiento & { azimut: number; elevacion: number };

/** Cada uno mira un poco arriba de su sistema: así deja lugar al letrero de la pieza. */
const ENCUADRES: Record<Vista, Encuadre> = {
  carro: { objetivo: [2.2, 7, 0], largo: 37, alto: 16, azimut: 35, elevacion: 20 },
  motor: { objetivo: [13.2, 6.35, 0.1], largo: 10.6, alto: 8, azimut: -25, elevacion: 18 },
  enfriamiento: { objetivo: [14.7, 5.4, 0], largo: 11, alto: 5.5, azimut: 55, elevacion: 32 },
  electrico: { objetivo: [15.1, 7.2, 0], largo: 14.5, alto: 5, azimut: 20, elevacion: 32 },
  suspension: { objetivo: [11, 5, 5.5], largo: 9, alto: 12.2, azimut: 60, elevacion: 16 },
  frenos: { objetivo: [9.8, 4.75, -5.1], largo: 7, alto: 4.6, azimut: -135, elevacion: 30 },
  caja: { objetivo: [12.1, 4.7, -3.1], largo: 8, alto: 5.6, azimut: -48, elevacion: 28 },
};

/** El mismo ángulo, contado para llegar por el camino más corto desde `cerca`. */
const porElCaminoCorto = (azimut: number, cerca: number) =>
  azimut + 360 * Math.round((cerca - azimut) / 360);

/**
 * A dónde va la cámara. `antes` es el encuadre del que viene; sin él, es la primera vez. Dentro del
 * mismo sistema se respeta el ángulo que eligió la persona, mientras se alcance a ver la pieza.
 */
export const encuadrar = (
  vista: Vista,
  pieza: PiezaId | null,
  antes?: { vista: Vista; encuadre: Encuadre }
): Encuadre => {
  const base = ENCUADRES[vista];
  let { azimut, elevacion } = antes?.vista === vista ? antes.encuadre : base;
  const { seVe, deCerca } = buscarPieza(pieza) ?? {};
  if (seVe && MathUtils.euclideanModulo(azimut - seVe.desde, 360) > seVe.hasta - seVe.desde) {
    azimut = seVe.mejor;
    elevacion = seVe.elevacion ?? elevacion;
  }
  azimut = porElCaminoCorto(azimut, antes?.encuadre.azimut ?? azimut);
  return { ...base, ...deCerca, azimut, elevacion };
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
