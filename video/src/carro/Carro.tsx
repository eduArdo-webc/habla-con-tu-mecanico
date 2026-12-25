import type { ReactNode } from "react";
import { COLOR } from "../tema.ts";
import { Carroceria } from "./Carroceria.tsx";
import { DIRECCION, FLECHAS, HORQUILLA, RESORTE, VENTILADOR } from "./chasis.ts";
import { LUGAR_MOTOR, RUEDA } from "./medidas.ts";
import { Alternador, Motor } from "./Motor.tsx";
import {
  EnParte,
  LosDosLados,
  NATURAL,
  Pintado,
  POLEAS_OSCURAS,
  Sistema,
  type Estado,
  type Trozo,
} from "./Pintura.tsx";
import * as t from "./trozos.ts";

const LLANTA = { ...NATURAL, detalle: COLOR.rin };

export const SISTEMAS = [
  "motor",
  "caja",
  "flechas",
  "enfriamiento",
  "alternador",
  "arranque",
  "bateria",
  "cables",
  "suspension",
  "frenos",
] as const;
export type NombreSistema = (typeof SISTEMAS)[number];
type PorSistema = Partial<Record<NombreSistema, number>>;

/** Cómo va el movimiento. Los giros van en radianes; lo demás, en unidades de la escena. */
export type Marcha = {
  /** Lo que ha avanzado la banda del motor. */
  banda?: number;
  ventilador?: number;
  /** Giro de las llantas de adelante y de atrás. */
  adelante?: number;
  atras?: number;
  /** Cuánto suben las llantas de adelante respecto a la carrocería. */
  rebote?: number;
};

type Props = {
  /** Cuánto está encendido cada sistema, de 0 a 1. */
  encendidos?: PorSistema & {
    /** Banda y poleas. Si no se dice, van igual que su motor y su alternador. */
    banda?: number;
  };
  /** Qué tan sólido se ve cada sistema apagado, de 0 a 1. */
  presencia?: PorSistema;
  /** Cuánto tapa cada sistema apagado al encendido que tiene detrás, de 0 a 1. */
  tapa?: PorSistema;
  /** 1: rines de adelante añil, cuando les llega la fuerza. */
  rines?: number;
  /** 1: carro pintado. 0: transparente. */
  pintura?: number;
  /** Qué tanto se ven las micas de los faros, de 0 a 1. */
  faros?: number;
  /** 1: llantas completas, sin que se vea el freno a través de ellas. */
  llantas?: number;
  abierto?: boolean;
  marcha?: Marcha;
  /** Lo que se mueve junto con el carro: las fichas de energía y de anticongelante. */
  children?: ReactNode;
};

const { altura: RY, adelante: XA, atras: XT, lado: RZ } = RUEDA;

/** Carro transparente con sus seis sistemas, cada uno en su lugar. */
export const Carro: React.FC<Props> = ({
  encendidos = {},
  presencia = {},
  tapa = {},
  rines = 0,
  pintura = 0,
  faros = 1,
  llantas = 0,
  abierto = false,
  marcha = {},
  children,
}) => {
  const { banda = 0, ventilador = 0, adelante = 0, atras = 0, rebote = 0 } = marcha;
  const de = (nombre: NombreSistema): Estado => ({
    encendido: encendidos[nombre] ?? 0,
    presencia: presencia[nombre] ?? 1,
    tapa: tapa[nombre] ?? 1,
  });
  const pinta = (nombre: NombreSistema, trozos: Trozo[]) => (
    <Sistema trozos={trozos} {...de(nombre)} />
  );
  const deBanda: Estado | undefined =
    encendidos.banda === undefined
      ? undefined
      : { ...de("motor"), encendido: encendidos.banda, paleta: POLEAS_OSCURAS };
  const claro = (1 - pintura) * (1 - rines);
  /** `hacia` es el lado del carro al que va: 1 pasajero, -1 conductor. */
  const flecha = (cual: "larga" | "corta", hacia: 1 | -1) => (
    <group
      position={[XA, RY, FLECHAS[cual].z]}
      rotation-x={-hacia * Math.asin(rebote / FLECHAS[cual].largo)}
    >
      <group rotation-z={-adelante}>{pinta("flechas", t.flechas[cual]())}</group>
    </group>
  );
  const rueda = (giro: number, conFuerza: boolean) => (
    <>
      {pinta("frenos", t.calipers())}
      <group rotation-z={-giro}>
        {pinta("frenos", t.discos())}
        <EnParte desde={0} hasta={pintura}>
          <Pintado trozos={t.hules()} paleta={LLANTA} />
          <Pintado trozos={t.rines()} paleta={LLANTA} />
        </EnParte>
        <EnParte desde={pintura} hasta={pintura + (1 - pintura) * (0.95 + 0.05 * llantas)}>
          <Pintado trozos={t.hules()} paleta={LLANTA} mascara="borra" />
        </EnParte>
        {/* Con el carro transparente se ve el freno a través de la llanta */}
        <EnParte
          desde={pintura}
          hasta={pintura + (conFuerza ? claro : 1 - pintura) * (0.4 + 0.6 * llantas)}
        >
          <Pintado trozos={t.rines()} paleta={LLANTA} mascara="borra" />
        </EnParte>
        {conFuerza ? (
          <EnParte desde={1 - rines * (1 - pintura)} hasta={1}>
            <Pintado trozos={t.rines()} paleta={{ ...LLANTA, detalle: COLOR.liquido }} />
          </EnParte>
        ) : null}
      </group>
    </>
  );
  return (
    <>
      <group position={LUGAR_MOTOR}>
        <Motor estado={de("motor")} estadoBanda={deBanda} banda={banda} />
        <Alternador estado={de("alternador")} estadoBanda={deBanda} banda={banda} />
        {pinta("arranque", t.arranque())}
        {pinta("caja", t.cajaVelocidades())}
      </group>
      {pinta("enfriamiento", t.enfriamiento())}
      <group position={[VENTILADOR.x, VENTILADOR.y, VENTILADOR.z]} rotation-x={ventilador}>
        {pinta("enfriamiento", t.aspas())}
      </group>
      {pinta("bateria", t.bateria())}
      {pinta("cables", t.cables())}
      {pinta("arranque", t.cableArranque())}
      {flecha("larga", 1)}
      {flecha("corta", -1)}
      <LosDosLados>
        {pinta("suspension", t.suspension())}
        <group position-y={rebote}>{pinta("suspension", t.nudo())}</group>
        <group
          position={[0, HORQUILLA.y, HORQUILLA.z]}
          rotation-x={-Math.asin(rebote / HORQUILLA.largo)}
        >
          {pinta("suspension", t.horquilla())}
        </group>
        <group
          position={DIRECCION.en}
          rotation-x={-Math.asin(rebote / (DIRECCION.hasta[2] - DIRECCION.en[2]))}
        >
          {pinta("suspension", t.barraDireccion())}
        </group>
        <group
          position={[RESORTE.x, RESORTE.arriba, RESORTE.z]}
          scale-y={1 - rebote / (RESORTE.arriba - RESORTE.abajo)}
        >
          {pinta("suspension", t.resorte())}
        </group>
        <group position={[XA, RY + rebote, RZ]}>{rueda(adelante, true)}</group>
        <group position={[XT, RY, RZ]}>{rueda(atras, false)}</group>
      </LosDosLados>
      {children}
      <Carroceria pintura={pintura} abierto={abierto} faros={faros} />
    </>
  );
};
