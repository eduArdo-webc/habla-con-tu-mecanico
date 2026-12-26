import type { SistemaId } from "./contenido";
import type { Trozo } from "./piezas";
import { avanzarCaja, ESTADO_CAJA, giroLlantas, PIEZAS_CAJA, quietoCaja } from "./piezas/caja";
import {
  avanzarElectrico,
  ESTADO_ELECTRICO,
  PIEZAS_ELECTRICO,
  quietoElectrico,
} from "./piezas/electrico";
import {
  ARRANQUE,
  avanzarEnfriamiento,
  ESTADO_ENFRIAMIENTO,
  GIRO_INICIAL,
  hacia,
  PASO_MOTOR,
  PIEZAS_ENFRIAMIENTO,
  quietoEnfriamiento,
} from "./piezas/enfriamiento";
import { avanzarFrenos, ESTADO_FRENOS, PIEZAS_FRENOS, quietoFrenos } from "./piezas/frenos";
import type { LugarEnCarro, ParteDe } from "./piezas/partes";
import {
  avanzarSuspension,
  ESTADO_SUSPENSION,
  movimientoSuspension,
  PIEZAS_SUSPENSION,
  quietoSuspension,
} from "./piezas/suspension";

// Cómo trabaja cada sistema. La escena no sabe de estados: a cada máquina le pide avanzar y le
// pregunta dónde va cada cosa.

/** termino: la acción de una sola vez ya acabó. vacia: la batería se quedó sin carga. */
export type Aviso = "termino" | "vacia";

/** Lo que un sistema mueve fuera de sus propias piezas. */
type EnElCarro = {
  /** Ángulo del cigüeñal: con él se mueve todo el motor. */
  motor?: number;
  /** `sube`: solo las dos de adelante. `gira`: las cuatro, en radianes sobre Z. */
  llanta?: { sube: number; gira: number };
  /** Lo que suben la carrocería, el motor y la caja. */
  carroceria?: number;
  /** Carga de la batería, de 0 a 1. */
  carga?: number;
  aviso?: Aviso | false;
};

type Sistema<Estado> = {
  inicial: Estado;
  /** `activo`: la persona prendió la acción. `reducido`: pidió menos movimiento. */
  avanzar: (estado: Estado, activo: boolean, dt: number, reducido: boolean) => Estado;
  /** Ya no hay nada que mover. */
  quieto: (estado: Estado, activo: boolean) => boolean;
  piezas: Record<string, readonly ParteDe<Estado>[]>;
  enElCarro: (estado: Estado) => EnElCarro;
};

/** Una parte que ya sabe en qué estado está su sistema. */
export type ParteViva = {
  nombre: string;
  trozos: () => Trozo[];
  mueve: boolean;
  lugares: () => LugarEnCarro[];
  brillo?: () => number;
};
export type Maquina = {
  piezas: [nombre: string, partes: ParteViva[]][];
  reiniciar: () => void;
  avanzar: (activo: boolean, dt: number, reducido: boolean) => void;
  quieto: (activo: boolean) => boolean;
  enElCarro: () => EnElCarro;
};

const maquina = <Estado>(sistema: Sistema<Estado>): Maquina => {
  let estado = sistema.inicial;
  return {
    piezas: Object.entries(sistema.piezas).map(([nombre, partes]) => [
      nombre,
      partes.map(({ lugares, brillo, ...parte }) => ({
        ...parte,
        lugares: () => lugares(estado),
        ...(brillo && { brillo: () => brillo(estado) }),
      })),
    ]),
    reiniciar: () => void (estado = sistema.inicial),
    avanzar: (activo, dt, reducido) =>
      void (estado = sistema.avanzar(estado, activo, dt, reducido)),
    quieto: (activo) => sistema.quieto(estado, activo),
    enElCarro: () => sistema.enElCarro(estado),
  };
};

/** Ángulo en el que descansa el motor: ahí los dos pistones van a distinta altura. */
export const MOTOR_QUIETO = GIRO_INICIAL;

/** Las piezas del motor no van aquí: se dibujan con todos los sistemas y solo dependen de su ángulo. */
export const armarMaquinas = (): Record<SistemaId, Maquina> => ({
  motor: maquina({
    inicial: { angulo: MOTOR_QUIETO, velocidad: 0 },
    avanzar: (e, encendido, dt, reducido) => {
      const meta = encendido ? 1 : 0;
      const velocidad = reducido ? meta : hacia(e.velocidad, meta, dt / ARRANQUE);
      return { velocidad, angulo: e.angulo + velocidad * dt * PASO_MOTOR };
    },
    quieto: ({ velocidad }, encendido) => !encendido && velocidad === 0,
    piezas: {},
    enElCarro: ({ angulo }) => ({ motor: angulo }),
  }),
  enfriamiento: maquina({
    inicial: ESTADO_ENFRIAMIENTO,
    avanzar: avanzarEnfriamiento,
    quieto: quietoEnfriamiento,
    piezas: PIEZAS_ENFRIAMIENTO,
    enElCarro: ({ giroMotor }) => ({ motor: giroMotor }),
  }),
  electrico: maquina({
    inicial: ESTADO_ELECTRICO,
    avanzar: avanzarElectrico,
    quieto: quietoElectrico,
    piezas: PIEZAS_ELECTRICO,
    enElCarro: ({ giroMotor, carga }) => ({
      motor: giroMotor,
      carga,
      aviso: carga === 0 && "vacia",
    }),
  }),
  suspension: maquina({
    inicial: ESTADO_SUSPENSION,
    avanzar: avanzarSuspension,
    quieto: quietoSuspension,
    piezas: PIEZAS_SUSPENSION,
    enElCarro: (estado) => {
      const { llanta, carroceria } = movimientoSuspension(estado);
      return { llanta, carroceria: carroceria.sube, aviso: estado.termino && "termino" };
    },
  }),
  frenos: maquina({
    inicial: ESTADO_FRENOS,
    avanzar: avanzarFrenos,
    quieto: quietoFrenos,
    piezas: PIEZAS_FRENOS,
    enElCarro: ({ giro }) => ({ llanta: { sube: 0, gira: -giro } }),
  }),
  caja: maquina({
    inicial: ESTADO_CAJA,
    avanzar: avanzarCaja,
    quieto: quietoCaja,
    piezas: PIEZAS_CAJA,
    // El motor cuenta su ángulo hacia adelante
    enElCarro: (estado) => ({
      motor: MOTOR_QUIETO - estado.motor,
      llanta: { sube: 0, gira: giroLlantas(estado) },
    }),
  }),
});

const formasDe = (piezas: Record<string, readonly { trozos: () => Trozo[] }[]>) =>
  Object.values(piezas)
    .flat()
    .map(({ trozos }) => trozos);
/** Las formas de cada sistema, para hacerlas de una en una. Las del motor se hacen con el carro. */
export const TAREAS_DE: Record<SistemaId, (() => unknown)[]> = {
  motor: [],
  enfriamiento: formasDe(PIEZAS_ENFRIAMIENTO),
  electrico: formasDe(PIEZAS_ELECTRICO),
  suspension: formasDe(PIEZAS_SUSPENSION),
  frenos: formasDe(PIEZAS_FRENOS),
  caja: formasDe(PIEZAS_CAJA),
};
