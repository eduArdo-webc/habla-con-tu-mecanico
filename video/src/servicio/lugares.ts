import { MathUtils, Vector3 } from "three";
import { FILTRO, LUGAR_FILTRO, TAPON_ACEITE, TAPON_VACIADO } from "../carro/motor.ts";
import type { Punto } from "../carro/piezas.ts";
import { entre } from "../objetos/tiempo.ts";
import { estadoAditivos, LUGAR_CHAROLA, PISO, VUELTAS_FILTRO } from "./guion.ts";
import { LUGAR_PANEL } from "./motorCorte.ts";
import { CHAROLA } from "./piezas.ts";

// En dónde va cada pieza que se mueve, según el avance que dice el guion.

// ---- Tapones ----

/** Tornillo que se desenrosca (`gira`) y luego se hace a un lado (`aparta`). */
export type Tornillo = { gira: number; aparta: number };
export const PUESTO: Tornillo = { gira: 0, aparta: 0 };

/** Cuánto sale cada tapón al desenroscarse y a dónde se va después. */
export const TAPONES = {
  vaciado: { sale: 0.5, aparta: [0.35, 0.35, -1.25] as Punto },
  aceite: { sale: 0.5, aparta: [0.05, -0.67, -1.25] as Punto },
} as const;
const mezcla = ([x, y, z]: Punto, k: number): Punto => [x * k, y * k, z * k];
/** Se levanta un poco a la mitad del camino, para no arrastrarse. */
export const lugarTaponAceite = ({ gira, aparta }: Tornillo): Punto => {
  const [x, y, z] = mezcla(TAPONES.aceite.aparta, aparta);
  return [
    TAPON_ACEITE[0] + x,
    TAPON_ACEITE[1] + TAPONES.aceite.sale * gira + y + 0.5 * Math.sin(Math.PI * aparta),
    TAPON_ACEITE[2] + z,
  ];
};
export const lugarTaponVaciado = ({ gira, aparta }: Tornillo): Punto => {
  const [x, y, z] = mezcla(TAPONES.vaciado.aparta, aparta);
  const { en, angulo } = TAPON_VACIADO;
  const sale = TAPONES.vaciado.sale * gira;
  return [en[0] + sale * Math.cos(angulo) + x, en[1] + sale * Math.sin(angulo) + y, en[2] + z];
};

// ---- Aceite ----

const NIVEL_CHAROLA = 0.34; // lo que sube el aceite en la charola
export const alturaCharola = (lleno: number) => CHAROLA.fondo - 0.01 + NIVEL_CHAROLA * lleno;

/** Chorro del cárter: pega menos lejos conforme se acaba. */
export const delCarter = (fuerza: number, lleno: number) => {
  const { en, angulo } = TAPON_VACIADO;
  const v = 0.45 + 1.5 * fuerza;
  return {
    en,
    hacia: [v * Math.cos(angulo), v * Math.sin(angulo), 0] as Punto,
    cae: PISO + alturaCharola(lleno) - 0.02,
    radio: 0.05 + 0.1 * fuerza,
  };
};

// ---- Filtros de aceite ----

const [FX, FY, FZ] = LUGAR_FILTRO;
const ROSCA = 0.55; // lo que avanza al desenroscarse
/** El viejo queda acostado en la charola, para que escurra. */
const ACOSTADO = {
  en: new Vector3(
    LUGAR_CHAROLA[0] - 0.1,
    PISO + CHAROLA.fondo + FILTRO.radio + 0.035,
    LUGAR_CHAROLA[2] + 0.85
  ),
  giro: 0.9,
};
const curva = (a: Vector3, b: Vector3, c: Vector3, k: number) =>
  a.clone().lerp(b, k).lerp(b.clone().lerp(c, k), k);
export const lugarFiltroViejo = ({ gira, baja }: { gira: number; baja: number }) => {
  const suelto = new Vector3(FX + ROSCA * gira, FY, FZ);
  const lejos = new Vector3(FX + 2.6, FY + 0.1, FZ);
  return {
    en: curva(suelto, lejos, ACOSTADO.en, baja),
    haciaAbajo: ACOSTADO.giro * MathUtils.smoothstep(baja, 0.25, 1),
    giro: VUELTAS_FILTRO * gira,
  };
};
export const lugarFiltroNuevo = ({ llega, gira }: { llega: number; gira: number }) => ({
  en: new Vector3(FX + 3.4, FY + 1.3, FZ - 0.4)
    .lerp(new Vector3(FX + ROSCA, FY, FZ), llega)
    .add(new Vector3(-ROSCA * gira, 0, 0)),
  // Se aprieta en el sentido del reloj, visto desde afuera
  giro: VUELTAS_FILTRO * (1 - gira),
});

// ---- Garrafa que llena por arriba ----

/** La garrafa va de frente a la cámara de ese momento. */
const DE_FRENTE = MathUtils.degToRad(54);
const DERECHA = new Vector3(Math.cos(DE_FRENTE), 0, -Math.sin(DE_FRENTE));
/** Entra ya acostada, por encima de las bujías, y al bajar termina de inclinarse. */
const ACOSTADA = MathUtils.degToRad(78);
const VERTIENDO = MathUtils.degToRad(112);
const SOBRE_EL_TAPON = new Vector3(TAPON_ACEITE[0], 6, TAPON_ACEITE[2]).addScaledVector(
  DERECHA,
  -0.22
);
export const lugarGarrafa = ({ vierte }: { vierte: number }) => ({
  boca: SOBRE_EL_TAPON.clone()
    .addScaledVector(DERECHA, -0.7 * (1 - vierte))
    .add(new Vector3(0, 1.3 * (1 - vierte), 0)),
  frente: DE_FRENTE,
  inclina: -MathUtils.lerp(ACOSTADA, VERTIENDO, vierte),
});
export const DE_GARRAFA = {
  en: SOBRE_EL_TAPON.toArray() as Punto,
  hacia: [DERECHA.x * 0.55, -0.3, DERECHA.z * 0.55] as Punto,
  cae: TAPON_ACEITE[1] + 0.02,
  radio: 0.13,
};

// ---- Filtro de aire ----

const DENTRO = new Vector3(...LUGAR_PANEL);
export const ABIERTA = MathUtils.degToRad(105);

/** Sale de cuadro por la derecha, despacio, para alcanzar a compararlo con el limpio. */
const HACIA_AFUERA = new Vector3(2.35, -0.3, -5.05);
export const lugarSucio = ({ sube, aparta }: { sube: number; aparta: number }) => ({
  en: DENTRO.clone()
    .add(new Vector3(0, 1.35 * sube, 0))
    .addScaledVector(HACIA_AFUERA, aparta),
  inclina: -0.5 * aparta,
});
export const lugarLimpio = ({ llega, baja }: { llega: number; baja: number }) =>
  DENTRO.clone().add(new Vector3(2.2 * (1 - llega), 1.5 * (1 - baja) + 0.7 * (1 - llega), 0));

// ---- Bujía ----

export const BUJIA = { cual: 1, rosca: 0.35, sube: 1.35 } as const;

// ---- Aditivos ----

/** Lugares de la garrafa y de los tres aditivos: al principio y cuando ya se hicieron a un lado. */
export const lugaresAditivos = (s: number) => {
  const { aparta, adelanta } = estadoAditivos(s);
  return {
    garrafa: [entre(0, -1.3, adelanta), 0, entre(-0.78, 0, adelanta)] as const,
    // El de la derecha se mueve primero
    botes: [0, 1, 2].map((i) => {
      const k = aparta[2 - i];
      return [entre(-1.25 + i * 1.2, 0.72 + i * 1.12, k), 0, entre(0.8, 0.45, k)] as const;
    }),
  };
};
