import { Carroceria } from "./Carroceria.tsx";
import { LUGAR_MOTOR } from "./medidas.ts";
import { Motor } from "./Motor.tsx";
import { COLOR } from "../tema.ts";
import { EnParte, NATURAL, Pintado, Sistema, type Estado } from "./Pintura.tsx";
import * as t from "./trozos.ts";

const LLANTA = { ...NATURAL, detalle: COLOR.rin };
/** Con el carro transparente se ve el freno a través de la llanta. */
const LLANTA_CLARA = { ...NATURAL, hule: COLOR.tinta, detalle: COLOR.rin };

export const SISTEMAS = [
  "motor",
  "caja",
  "enfriamiento",
  "electrico",
  "suspension",
  "frenos",
] as const;
export type NombreSistema = (typeof SISTEMAS)[number];

type Props = {
  /** Cuánto está encendido cada sistema, de 0 a 1. */
  encendidos?: Partial<Record<NombreSistema, number>>;
  /** Qué tan sólido se ve cada sistema apagado, de 0 a 1. */
  presencia?: Partial<Record<NombreSistema, number>>;
  /** Cuánto tapa cada sistema apagado al encendido que tiene detrás, de 0 a 1. */
  tapa?: Partial<Record<NombreSistema, number>>;
  /** 1: carro pintado. 0: transparente. */
  pintura?: number;
};

/** Carro transparente con sus seis sistemas, cada uno en su lugar. */
export const Carro: React.FC<Props> = ({
  encendidos = {},
  presencia = {},
  tapa = {},
  pintura = 0,
}) => {
  const de = (nombre: NombreSistema): Estado => ({
    encendido: encendidos[nombre] ?? 0,
    presencia: presencia[nombre] ?? 1,
    tapa: tapa[nombre] ?? 1,
  });
  return (
    <>
      <group position={LUGAR_MOTOR}>
        <Motor estado={de("motor")} />
        <Sistema trozos={t.cajaVelocidades()} {...de("caja")} />
        <Sistema trozos={t.alternador()} {...de("electrico")} tapa={1} />
        <Sistema trozos={t.arranque()} {...de("electrico")} />
      </group>
      <Sistema trozos={t.flechas()} {...de("caja")} />
      <Sistema trozos={t.enfriamiento()} {...de("enfriamiento")} />
      <Sistema trozos={t.bateria()} {...de("electrico")} />
      <Sistema trozos={t.cables()} {...de("electrico")} />
      <Sistema trozos={t.suspension()} {...de("suspension")} />
      <Sistema trozos={t.frenos()} {...de("frenos")} />
      <EnParte desde={0} hasta={pintura}>
        <Pintado trozos={t.hules()} paleta={LLANTA} />
        <Pintado trozos={t.rines()} paleta={LLANTA} />
      </EnParte>
      <EnParte desde={pintura} hasta={pintura + (1 - pintura) * 0.95}>
        <Pintado trozos={t.hules()} paleta={LLANTA_CLARA} mascara="borra" />
      </EnParte>
      <EnParte desde={pintura} hasta={pintura + (1 - pintura) * 0.4}>
        <Pintado trozos={t.rines()} paleta={LLANTA_CLARA} mascara="borra" />
      </EnParte>
      <Carroceria pintura={pintura} />
    </>
  );
};
