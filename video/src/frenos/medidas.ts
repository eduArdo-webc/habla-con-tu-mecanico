/**
 * Medidas del freno. 1 unidad = 100 mm (disco de 295 × 25 mm, balata de 142 × 56 mm).
 * El eje de la rueda es X y apunta hacia afuera del carro; el centro del disco está en X = 0.
 * Los ángulos se miden alrededor del eje, desde +Z (donde está el cáliper) hacia arriba.
 */
export const DISCO = {
  radio: 1.475,
  radioInterior: 0.865, // donde empieza la cara de fricción
  grosor: 0.25,
  hueco: 0.08, // canal de ventilación entre las dos caras
  aletas: 32,
  campana: { radio: 0.78, radioInterior: 0.7, frente: 0.395, fondo: 0.325 },
} as const;

export const MAZA = {
  radio: 0.335,
  desde: -0.53,
  hasta: 0.47,
  brida: { radio: 0.66, desde: 0.2, hasta: 0.318 },
  birlos: { cantidad: 5, distancia: 0.5715, radio: 0.06, hasta: 0.7 },
} as const;

export const BALATA = {
  pasta: 0.1, // grosor con la balata nueva
  placa: 0.06,
  radioPasta: [0.905, 1.445],
  radioPlaca: [0.89, 1.46],
  anguloPasta: 0.5,
  anguloPlaca: 0.545,
} as const;

/** Separación entre balata y disco con el pedal suelto. Está exagerada: en un carro son décimas de milímetro. */
export const HOLGURA = 0.09;

export const CALIPER = {
  angulo: 0.34,
  centro: 1.18, // distancia del eje de la rueda al eje del pistón
  cilindro: { radio: 0.4, desde: -1.12, hasta: -0.44 },
  barreno: { radio: 0.276, desde: -1.02 },
  brazo: { desde: -0.72, hasta: -0.44, radio: 0.92 }, // lado del carro
  dedos: { desde: 0.337, hasta: 0.545, radio: 0.99 }, // lado de la llanta
  puente: { radioInterior: 1.54, radio: 1.72 },
  oreja: { desde: -0.72, hasta: -0.59, radio: [1.5, 1.71], angulo: 0.72 },
} as const;

/** Lugar de las caras de apoyo cuando el cáliper está en su origen (corrimiento = 0). */
export const APOYO_DEDOS = CALIPER.dedos.desde - 0.002;

export const PISTON = { radio: 0.27, largo: 0.46 } as const;

export const SOPORTE = {
  angulo: 0.655,
  medioAngulo: 0.07,
  desde: -0.47,
  hasta: 0.34,
  puente: [1.53, 1.7],
  perno: { radio: 0.048, distancia: 1.61, desde: -0.88, hasta: -0.4 },
} as const;

/** Llanta 205/60R16. Sus medidas en X están puestas como cuando va atornillada a la maza. */
export const LLANTA = {
  centro: 0.44, // a la mitad del ancho; libra el poste, que llega a X = -0.66
  radio: 3.26,
  tacos: 36,
  rin: {
    interior: 1.94,
    apoyo: DISCO.campana.frente,
    plato: 0.2,
    hoyoMaza: 0.36,
    hoyoBirlo: 0.085,
  },
} as const;

export const TUERCA = { radio: 0.125, alto: 0.2 } as const;

/** Punta que rectifica el disco: su ancho a lo largo del radio y la mitad de su alto. */
export const BURIL = { ancho: 0.035, medioAlto: 0.075 } as const;

export const PEDAL = {
  altura: 0.12, // altura del perno de giro
  recorrido: (21 * Math.PI) / 180,
  punta: [0.44, -1.1], // centro de la zapata con el pedal arriba, medido desde el perno
  inclinacion: (34 * Math.PI) / 180,
} as const;

export const BASE = {
  arriba: -1.62,
  abajo: -3.5, // cuando lleva la llanta, para que no la toque
  alto: 0.28,
} as const;

/** Lugar en X de cada cara, según qué tan cerrada está cada balata (0 = suelta, 1 = apretada). */
export const lugares = (
  interior: number,
  exterior: number,
  pasta: number = BALATA.pasta,
  grosorDisco: number = DISCO.grosor
) => {
  const cara = grosorDisco / 2;
  const holguraInterior = HOLGURA * (1 - interior);
  const holguraExterior = HOLGURA * (1 - exterior);
  const respaldoInterior = cara + holguraInterior + pasta + BALATA.placa;
  const respaldoExterior = cara + holguraExterior + pasta + BALATA.placa;
  return {
    cara,
    /** Distancia del centro del disco a la cara de la pasta. */
    pastaInterior: cara + holguraInterior,
    pastaExterior: cara + holguraExterior,
    /** Distancia del centro del disco a la espalda de la placa. */
    respaldoInterior,
    respaldoExterior,
    /** Cuánto se recorre el cuerpo del cáliper: siempre empuja la balata de afuera. */
    cuerpo: respaldoExterior - APOYO_DEDOS,
  };
};
