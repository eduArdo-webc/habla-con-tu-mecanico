/**
 * Medidas del carro de juguete. 1 unidad = 100 mm.
 * X apunta al frente del carro, Y hacia arriba (el piso está en 0) y Z hacia el lado del pasajero.
 */
export const RUEDA = {
  altura: 3.26, // el radio de la llanta: así toca el piso
  adelante: 11,
  atras: -9,
  lado: 6.75, // distancia del centro del carro al centro del disco
} as const;

/** Centro del cigüeñal dentro del carro. */
export const LUGAR_MOTOR = [13.05, 4.15, 0.9] as const;

/** Llanta 205/60R16. En X, el 0 es el centro del disco y crece hacia afuera del carro. */
export const LLANTA = {
  centro: 0.44, // a la mitad del ancho
  radio: 3.26,
  tacos: 36,
  rin: {
    interior: 1.94,
    apoyo: 0.395, // donde se recarga en la campana del disco
    plato: 0.2,
    hoyoMaza: 0.36,
    hoyoBirlo: 0.085,
    birlos: 0.5715, // distancia del centro a cada birlo
  },
} as const;
