import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { sector } from "../frenos/formas.ts";
import { BALATA } from "../frenos/medidas.ts";

export const CARTON = 0.05; // grueso de las paredes

export type MedidaCaja = readonly [ancho: number, alto: number, fondo: number];

const lamina = (x: number, y: number, z: number) => new RoundedBoxGeometry(x, y, z, 3, 0.018);

/** Caja sin tapa, apoyada en Y = 0 y centrada en X y Z. */
export const partesCaja = ([ancho, alto, fondo]: MedidaCaja) => [
  lamina(ancho, CARTON, fondo).translate(0, CARTON / 2, 0),
  ...[1, -1].flatMap((lado) => [
    lamina(ancho, alto, CARTON).translate(0, alto / 2, (lado * (fondo - CARTON)) / 2),
    lamina(CARTON, alto, fondo).translate((lado * (ancho - CARTON)) / 2, alto / 2, 0),
  ]),
];

/** Franja de color que da la vuelta a la caja, como en un empaque de refacción. */
export const geometriaFranja = ([ancho, , fondo]: MedidaCaja, alto: number) =>
  new RoundedBoxGeometry(ancho + 0.014, alto, fondo + 0.014, 3, 0.02).translate(0, alto / 2, 0);

/** Solapa parada sobre su doblez, que queda en el origen y corre a lo largo de X. */
export const geometriaSolapa = (ancho: number, largo: number) =>
  lamina(ancho, largo, CARTON * 0.8).translate(0, largo / 2, 0);

/** Balata muy gastada: casi no le queda pasta y tiene surcos. La placa queda en su lugar de siempre. */
export const VIEJA = { pasta: 0.045, surco: 0.034, bandas: 7 } as const;

/** Hasta dónde llega cada banda en la punta despostillada, de adentro hacia la orilla. */
const PUNTA = [0.5, 0.5, 0.5, 0.485, 0.44, 0.41, 0.345];

export const partesPastaVieja = () => {
  const [adentro, afuera] = BALATA.radioPasta;
  const paso = (afuera - adentro) / VIEJA.bandas;
  return [-1, 1].flatMap((mitad) =>
    Array.from({ length: VIEJA.bandas }, (_, i) => {
      const r = adentro + paso * i;
      const angulos = [0.018, mitad > 0 ? PUNTA[i] : BALATA.anguloPasta]
        .map((t) => t * mitad)
        .sort((a, b) => a - b);
      return sector(
        [r, r + paso],
        [angulos[0], angulos[1]],
        [i % 2 === 0 ? 0 : VIEJA.surco, VIEJA.pasta],
        0.003
      );
    })
  );
};
