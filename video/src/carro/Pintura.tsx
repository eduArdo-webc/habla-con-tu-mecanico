import type { ReactNode } from "react";
import { NotEqualStencilFunc, ReplaceStencilOp, ZeroStencilOp } from "three";
import type { Parte } from "../revelado.ts";
import { APAGADO, ENCENDIDO, NATURAL, type Paleta, type Trozo } from "./pinceles.ts";

export {
  APAGADO,
  ENCENDIDO,
  lista,
  NATURAL,
  POLEAS_OSCURAS,
  type Pincel,
  type Trozo,
} from "./pinceles.ts";

/**
 * El sistema encendido se dibuja primero y deja una marca donde se ve. Con ella, lo que va
 * enfrente (el cristal del carro, el radiador) sabe dónde no debe taparlo.
 */
const MARCA = { stencilWrite: true, stencilRef: 1 } as const;
export const MASCARAS = {
  pone: { ...MARCA, stencilZPass: ReplaceStencilOp },
  respeta: { ...MARCA, stencilFunc: NotEqualStencilFunc },
  borra: { ...MARCA, stencilZPass: ZeroStencilOp },
} as const;

type PropsPintado = { trozos: Trozo[]; paleta?: Paleta; mascara?: keyof typeof MASCARAS };

export const Pintado: React.FC<PropsPintado> = ({ trozos, paleta = NATURAL, mascara }) => (
  <>
    {trozos.map(({ forma, pincel }) => (
      <mesh
        key={forma.uuid}
        geometry={forma}
        renderOrder={mascara === "pone" ? -1 : 0}
        castShadow={mascara !== "respeta"}
        receiveShadow
      >
        <meshStandardMaterial
          color={paleta[pincel]}
          roughness={pincel === "hule" ? 0.8 : 0.5}
          metalness={0}
          {...(mascara ? MASCARAS[mascara] : {})}
        />
      </mesh>
    ))}
  </>
);

/** Lo que lleva dentro solo sale en una parte de las pasadas (ver revelado.ts). */
export const EnParte: React.FC<Parte & { children: ReactNode }> = ({ desde, hasta, children }) => {
  const parte: Parte = { desde, hasta };
  return hasta > desde ? <group userData={{ parte }}>{children}</group> : null;
};

export type Estado = {
  /** 0: lila claro. 1: añil. Se funden con pasadas, así que se puede animar. */
  encendido?: number;
  /** Qué tan sólido se ve cuando está apagado. */
  presencia?: number;
  /** Cuánto tapa, cuando está apagado, al sistema encendido que tiene detrás. */
  tapa?: number;
  /** Colores de cuando está encendido. */
  paleta?: Paleta;
};

export const Sistema: React.FC<Estado & { trozos: Trozo[] }> = ({
  encendido = 0,
  presencia = 1,
  tapa = 1,
  paleta = ENCENDIDO,
  trozos,
}) => {
  const visible = (1 - encendido) * presencia;
  const medio = encendido + visible * tapa;
  return (
    <>
      <EnParte desde={0} hasta={encendido}>
        <Pintado trozos={trozos} paleta={paleta} mascara="pone" />
      </EnParte>
      <EnParte desde={encendido} hasta={medio}>
        <Pintado trozos={trozos} paleta={APAGADO} mascara="borra" />
      </EnParte>
      <EnParte desde={medio} hasta={encendido + visible}>
        <Pintado trozos={trozos} paleta={APAGADO} mascara="respeta" />
      </EnParte>
    </>
  );
};

/** Repite lo que lleva dentro, reflejado del otro lado del carro (z negativo). */
export const LosDosLados: React.FC<{ children: ReactNode }> = ({ children }) => (
  <>
    {children}
    <group scale-z={-1}>{children}</group>
  </>
);
