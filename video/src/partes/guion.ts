import { mezclarVistas, type Vista } from "../camara.ts";
import type { NombreSistema } from "../carro/Carro.tsx";
import { RUEDA } from "../carro/medidas.ts";
import { avance, recorrido, type Texto } from "../guion.ts";

/** Guion del video "Las partes de tu carro": qué pasa en cada segundo. Todo sale del tiempo. */
export const DURACION = 54;

export const TITULOS: Texto[] = [
  { renglones: ["Tu carro tiene", "6 sistemas"], tramo: [-1, 4.95] },
  { renglones: ["Motor:", "da la fuerza"], tramo: [5, 8.95] },
  { renglones: ["Caja: la lleva", "a las llantas"], tramo: [9, 12.95] },
  { renglones: ["Enfriamiento: evita", "que se caliente"], tramo: [13, 17.95] },
  { renglones: ["Eléctrico:", "da la energía"], tramo: [18, 21.95] },
  { renglones: ["Suspensión:", "absorbe los baches"], tramo: [22, 25.95] },
  { renglones: ["Frenos:", "detienen el carro"], tramo: [26, 29.95] },
  { renglones: ["La batería", "arranca el carro"], tramo: [30, 35.95] },
  { renglones: ["El alternador", "recarga la batería"], tramo: [36, 42.95] },
  { renglones: ["¿Se apaga? Quizá", "no es la batería"], tramo: [43, 47.95] },
  { renglones: ["Pide que midan", "los dos"], tramo: [48, 99] },
];

type Tramo = readonly [desde: number, hasta: number];
/** Segundos que tarda en irse una toma, y lo mismo en llegar la siguiente. */
export const CAMBIO = 0.8;
/** A qué segundo empieza el cambio a cada toma. */
export const TOMAS = { carro: 0, frenos: 25.1, cofre: 29.1 } as const;

/** Segundos en los que el video comprimido lleva un cuadro completo. */
export const COMPLETOS = [
  5,
  9,
  13,
  18,
  22,
  TOMAS.frenos + CAMBIO,
  TOMAS.cofre + CAMBIO,
  36,
  43,
  48,
];

/** Sube de 0 a 1 en `desde` y vuelve a 0 en `hasta`, despacio. */
const luz = (s: number, desde: number, hasta: number, dura = 0.8) =>
  avance(s, [desde, desde + dura]) - avance(s, [hasta, hasta + dura]);

/** Pasa de una vista a la siguiente en los tramos que se le digan. */
type Paso = { en: Tramo; vista: Vista };
const camino = (s: number, primera: Vista, pasos: readonly Paso[]) =>
  pasos.reduce((v, { en, vista }) => mezclarVistas(v, vista, avance(s, en)), primera);

type Velocidades = Parameters<typeof recorrido>[0];
/** Lo que se ha avanzado hasta el segundo `s`, en las mismas unidades que las velocidades. */
const sumar = (velocidades: Velocidades, s: number) => (recorrido(velocidades, s) * 180) / Math.PI;

// ---- Toma 1: el carro completo, segundos 0 a 26 ----

/** Llantas, en grados por segundo: cuando llega la fuerza y al pasar el tope. */
const GIRO_LLANTAS: Velocidades = [
  [0, 0],
  [10, 0],
  [11.1, 77],
  [12.7, 77],
  [14.3, 0],
  [21.7, 0],
  [22.5, 77],
  [27, 77],
];
/** Banda del motor. Tan despacio que se le puede seguir con la vista. */
const BANDA_CARRO: Velocidades = [
  [0, 0],
  [4.9, 0],
  [5.9, 3],
  [27, 3],
];
export const ASPAS_POR_BANDA = 1.35; // radianes que gira el ventilador por cada unidad de banda

/** Lo que ha rodado el carro sobre su base. */
export const rodado = (s: number) => recorrido(GIRO_LLANTAS, s) * RUEDA.altura;

export const TOPE = { medio: 2.6, alto: 0.72, pasa: 24.4 } as const;
/** Lugar del centro del tope en X; se queda en el piso mientras el carro avanza. */
export const lugarTope = (s: number) => RUEDA.adelante + rodado(TOPE.pasa) - rodado(s);
/** Altura del tope a la distancia `u` de su centro. */
export const alturaTope = (u: number) =>
  Math.abs(u) < TOPE.medio ? (TOPE.alto * (1 + Math.cos((Math.PI * u) / TOPE.medio))) / 2 : 0;
/** Cuánto sube el centro de una llanta que está a la distancia `u` del tope, sin encimarse. */
export const subeLlanta = (u: number) => {
  const R = RUEDA.altura;
  let alto = 0;
  for (let v = -R; v <= R; v += R / 80)
    alto = Math.max(alto, alturaTope(u + v) + Math.sqrt(R * R - v * v) - R);
  return alto;
};

const LARGA = 90;
const VISTA_INICIO: Vista = {
  objetivo: [2.2, 5, 0],
  azimut: 31,
  elevacion: 27,
  distancia: LARGA,
  zoom: 1,
  dx: 30,
  dy: -120,
};
const VISTA_MOTOR: Vista = { ...VISTA_INICIO, azimut: 34, elevacion: 30, dx: 40, zoom: 1.04 };
const VISTA_CAJA: Vista = {
  objetivo: [11.8, 4, 1.2],
  azimut: 37,
  elevacion: 27,
  distancia: LARGA,
  zoom: 1.75,
  dx: 0,
  dy: -110,
};
/** Más de lado: así se ven las dos mangueras, la de arriba y la de abajo. */
const VISTA_AGUA: Vista = {
  objetivo: [15.7, 5.6, 0.7],
  azimut: 54,
  elevacion: 34,
  distancia: LARGA,
  zoom: 2.3,
  dx: 0,
  dy: -130,
};
const VISTA_ENERGIA: Vista = {
  objetivo: [15.4, 6.6, 0],
  azimut: 34,
  elevacion: 38,
  distancia: LARGA,
  zoom: 1.95,
  dx: 0,
  dy: -110,
};
const VISTA_TOPE: Vista = {
  objetivo: [11, 4.9, 6],
  azimut: 61,
  elevacion: 13,
  distancia: LARGA,
  zoom: 2.3,
  dx: 0,
  dy: -130,
};
const VISTAS_CARRO: Paso[] = [
  { en: [0, 9], vista: VISTA_MOTOR },
  { en: [8.7, 10.4], vista: VISTA_CAJA },
  { en: [12.7, 14.3], vista: VISTA_AGUA },
  { en: [17.7, 19.1], vista: VISTA_ENERGIA },
  { en: [21.4, 23.3], vista: VISTA_TOPE },
];

type PorSistema = Partial<Record<NombreSistema, number>>;

export const estadoCarro = (s: number) => {
  const todos = luz(s, 2.2, 4.7);
  const energia = todos + luz(s, 18, 21.8);
  const caja = luz(s, 9.1, 12.8);
  const suspension = avance(s, [21.9, 22.7]);
  const tope = lugarTope(s);
  const sube = subeLlanta(RUEDA.adelante - tope);
  const alza = 0.13 * sube;
  const banda = sumar(BANDA_CARRO, s);
  const encendidos: PorSistema = {
    motor: avance(s, [2.2, 3]) - avance(s, [9.6, 10.4]),
    caja: todos + caja,
    flechas: todos + luz(s, 9.8, 12.8),
    enfriamiento: todos + luz(s, 13, 17.8),
    alternador: energia,
    arranque: energia,
    bateria: energia,
    cables: energia,
    suspension: todos + suspension,
    frenos: todos,
  };
  return {
    pintura: 1 - avance(s, [1.1, 2.9]),
    encendidos,
    rines: luz(s, 10.4, 12.8),
    /** El radiador casi se borra mientras se habla del motor, la caja y lo eléctrico. */
    presencia: { enfriamiento: 1 - 0.65 * (luz(s, 4.7, 13) + luz(s, 17.8, 21.8)) } as PorSistema,
    marcha: {
      banda,
      ventilador: banda * ASPAS_POR_BANDA,
      adelante: recorrido(GIRO_LLANTAS, s),
      atras: recorrido(GIRO_LLANTAS, s),
      rebote: sube - alza,
    },
    /** Después del motor y la caja, el alternador ya no tapa lo que se está explicando. */
    tapaAlternador: 1 - avance(s, [12.9, 13.6]),
    /** Con la suspensión, las llantas van completas y las micas de los faros no estorban. */
    suspension,
    /** Lo que sube la carrocería sobre la llanta de adelante: casi nada. */
    alza,
    rodado: rodado(s),
    tope,
    /** La base se alarga hacia adelante para que quepa el tope. */
    baseHasta: 18.8 + 26 * avance(s, [21.5, 22.8]),
    /** El tope aparece cuando la base ya se alargó. */
    seVeTope: avance(s, [21.9, 22.9]),
    agua: { cuanto: luz(s, 13.5, 17.6, 0.5), va: 3.4 * s },
    energia: { cuanto: luz(s, 18.5, 21.6, 0.5), va: 2.8 * s },
    faros: luz(s, 19, 21.6, 0.6),
    vista: camino(s, VISTA_INICIO, VISTAS_CARRO),
  };
};

// ---- Toma 2: el freno de la otra lección, segundos 26 a 30 ----

const GIRO_FRENO: Velocidades = [
  [25, 88],
  [27.7, 88],
  [29.6, 0],
];
export const estadoFrenado = (s: number) => ({
  giro: recorrido(GIRO_FRENO, s),
  pedal: avance(s, [27.1, 28.2]),
  interior: avance(s, [27.2, 27.75]),
  exterior: avance(s, [27.75, 28.2]),
});

// ---- Toma 3: el cofre abierto, segundos 30 a 54 ----

const BANDA_COFRE: Velocidades = [
  [29, 0],
  [32.4, 0],
  [33.1, 1.1], // el motor de arranque lo mueve despacio
  [33.6, 1.1],
  [34.4, 3], // ya prendió
  [45.8, 3],
  [47.4, 0], // se apaga
  [50.7, 0],
  [51.7, 3],
  [55, 3],
];

const VISTA_COFRE: Vista = {
  objetivo: [14, 6.2, 0],
  azimut: 40,
  elevacion: 40,
  distancia: LARGA,
  zoom: 2.2,
  dx: 0,
  dy: -120,
};

/** Agujas del multímetro: dónde están las puntas. 0: en el aire, 1: en la batería, 2: en el alternador. */
export const MIDE = {
  llega: [48, 49.2],
  bateria: [49.1, 49.8],
  suelta: [51, 51.5],
  alternador: [51.3, 52.4],
} as const satisfies Record<string, Tramo>;

export const estadoCofre = (s: number) => {
  const faros = luz(s, 36.6, 45.2, 1);
  return {
    encendidos: {
      bateria: 1,
      cables: 1,
      arranque: 1 - avance(s, [35.8, 36.6]),
      alternador: luz(s, 36.1, 43.5, 1) + avance(s, [48, 48.9]),
      motor: luz(s, 33.7, 35.7),
      /** Sigue encendida mientras se explica que mueve al alternador. */
      banda: avance(s, [33.7, 34.5]) - avance(s, [43.5, 44.5]) + avance(s, [48, 48.9]),
    },
    marcha: { banda: sumar(BANDA_COFRE, s), ventilador: sumar(BANDA_COFRE, s) * ASPAS_POR_BANDA },
    /** Energía por cada cable: qué tanto se ve y cuánto ha avanzado. */
    arranque: { cuanto: luz(s, 31.2, 34, 0.5), va: 2.8 * s },
    carga: { cuanto: luz(s, 37, 43.4, 0.6), va: 2.8 * s },
    gasto: { cuanto: luz(s, 43.4, 45.6, 0.6), va: 2.2 * s },
    faros,
    /** Rayitas de carga de la batería, de 0 a 5. */
    nivel: 3 - avance(s, [31.7, 34]) + 3 * avance(s, [37.6, 42.2]) - 5 * avance(s, [43.8, 46.6]),
    multimetro: avance(s, MIDE.llega),
    /** Lo que marca la aguja, de 0 a 1. No es una medida: solo dice que hay lectura. */
    aguja: 0.55 * luz(s, 49.8, 51, 0.6) + 0.72 * avance(s, [52.4, 53.1]),
    vista: camino(s, VISTA_COFRE, [
      { en: [30, 47], vista: { ...VISTA_COFRE, azimut: 35 } },
      { en: [47.2, 49.4], vista: { ...VISTA_COFRE, azimut: 38, zoom: 1.85, dy: 40 } },
    ]),
  };
};

/** Etiquetas con el nombre de las piezas en la toma del cofre. */
export const ETIQUETAS = {
  bateria: [30.7, 47.9],
  alternador: [36.2, 47.9],
} as const satisfies Record<string, Tramo>;
