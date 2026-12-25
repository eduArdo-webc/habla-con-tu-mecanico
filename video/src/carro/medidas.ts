/**
 * Medidas del carro de juguete. 1 unidad = 100 mm, igual que el freno: así se usa la misma llanta.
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
