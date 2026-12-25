import { CARROCERIA } from "./carroceria";
import { hule, rin } from "./llanta";
import * as m from "./motor";
import * as mov from "./movimiento";
import type { Lugar } from "./movimiento";
import type { Trozo } from "./pinceles";
import * as v from "./vecinos";

// La lista de lo que hay que dibujar. La escena la recorre y scripts-carro/revisar-motor.ts la
// revisa: lo que se comprueba es lo mismo que se ve.

export * from "./pinceles";
export { CARROCERIA, PINTURA, type ParteCarroceria } from "./carroceria";
export { LUGARES_LLANTAS } from "./llanta";
export { LUGAR_MOTOR, RUEDA } from "./medidas";
export { avanceBanda, giroCiguenal, mecanismo, type Lugar } from "./movimiento";
export const LLANTA_3D = { hule, rin } as const;

export type Parte = {
  nombre: string;
  /** Sus formas, hechas la primera vez que se piden. */
  trozos: () => Trozo[];
  /** Falso si se queda en el mismo lugar para cualquier ángulo. */
  mueve: boolean;
  /** Dónde se dibuja, una o varias veces, según el ángulo del cigüeñal. En ejes del motor. */
  lugares: (angulo: number) => Lugar[];
};

const fija = (
  nombre: string,
  trozos: () => Trozo[],
  en: readonly Lugar["en"][] = [[0, 0, 0]]
): Parte => {
  const lugares = en.map((p): Lugar => ({ en: p, giro: 0 }));
  return { nombre, trozos, mueve: false, lugares: () => lugares };
};
const movil = (nombre: string, trozos: () => Trozo[], lugares: Parte["lugares"]): Parte => ({
  nombre,
  trozos,
  mueve: true,
  lugares,
});
const polea = (nombre: v.NombrePolea, dice: string) =>
  movil(dice, v.poleas[nombre], (angulo) => [mov.lugarPolea(nombre, angulo)]);

/** El motor, separado por lo que la persona puede tocar. */
export const MOTOR = {
  pistones: [
    movil("pistón", mov.piston, (a) => mov.mecanismo(a).map(({ piston }) => piston)),
    movil("biela", mov.biela, (a) => mov.mecanismo(a).map(({ biela }) => biela)),
  ],
  ciguenal: [
    movil("cigüeñal", mov.ciguenal, (a) => [{ en: [0, 0, 0], giro: mov.giroCiguenal(a) }]),
  ],
  bujias: [fija("bujía", m.bujia, m.LUGARES_BUJIAS)],
  aceite: [fija("cárter", m.carter), fija("aceite", m.aceite)],
  filtroAceite: [fija("filtro de aceite", m.filtroAceite, [m.LUGAR_FILTRO])],
  filtroAire: [fija("filtro de aire", m.filtroAire)],
  resto: [
    fija("bloque", m.bloque),
    fija("banda", v.banda),
    movil("marca de la banda", v.marcaBanda, mov.lugaresMarcas),
    polea("ciguenal", "polea del cigüeñal"),
    polea("bomba", "polea de la bomba"),
  ],
} as const satisfies Record<string, readonly Parte[]>;
export type PiezaMotor = keyof typeof MOTOR;

/** Van pegados al motor pero son de otros sistemas. Mismos ejes que el motor. */
export const VECINOS = {
  alternador: [fija("alternador", v.alternador), polea("alternador", "polea del alternador")],
  cajaVelocidades: [fija("caja de velocidades", v.cajaVelocidades)],
} as const satisfies Record<string, readonly Parte[]>;

/**
 * Las tareas para tener listo todo el 3D. Haciendo una o dos por cuadro, la página no se congela.
 * Cada forma se recuerda, así que da igual si la escena pide alguna antes.
 */
export const TAREAS: readonly (() => unknown)[] = [
  ...Object.values(CARROCERIA),
  hule,
  rin,
  ...[...Object.values(MOTOR), ...Object.values(VECINOS)].flat().map(({ trozos }) => trozos),
];
