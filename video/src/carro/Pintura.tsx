import type { ReactNode } from "react";
import { NotEqualStencilFunc, ReplaceStencilOp, ZeroStencilOp, type BufferGeometry } from "three";
import { unir } from "../frenos/formas.ts";
import type { Parte } from "../revelado.ts";
import { COLOR } from "../tema.ts";

/** Pinceles: cada trozo dice qué papel tiene y el color sale de la paleta que se esté usando. */
export type Pincel = "cuerpo" | "tapa" | "detalle" | "oscuro" | "hule" | "pasta";
export type Trozo = { forma: BufferGeometry; pincel: Pincel };
type Paleta = Record<Pincel, string>;

/** Colores de cerca, cuando el motor es el protagonista. */
export const NATURAL: Paleta = {
  cuerpo: COLOR.campana,
  tapa: COLOR.principal,
  detalle: COLOR.corte,
  oscuro: COLOR.bordeFuerte,
  hule: COLOR.tinta,
  pasta: COLOR.acento,
};
/** El sistema del que se está hablando: añil sólido. */
export const ENCENDIDO: Paleta = {
  cuerpo: COLOR.principal,
  tapa: "#45309F", // entre "principal" y "liquido"
  detalle: COLOR.corte,
  oscuro: COLOR.principalFuerte,
  hule: COLOR.tinta,
  pasta: COLOR.acento,
};
/** Los demás sistemas: lila claro. */
export const APAGADO: Paleta = {
  cuerpo: "#DACBEA",
  tapa: "#CDBBE2",
  detalle: "#EBE1F4",
  oscuro: "#BDAAD3",
  hule: "#A48FC0",
  pasta: "#F3CFE0",
};

/** Hace la lista una sola vez y une las formas del mismo color. */
export const lista = (hacer: () => [Pincel, ...BufferGeometry[][]][]) => {
  let hecha: Trozo[] | undefined;
  return () =>
    (hecha ??= hacer().map(([pincel, ...grupos]) => ({ pincel, forma: unir(...grupos.flat()) })));
};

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
};

export const Sistema: React.FC<Estado & { trozos: Trozo[] }> = ({
  encendido = 0,
  presencia = 1,
  tapa = 1,
  trozos,
}) => {
  const visible = (1 - encendido) * presencia;
  const medio = encendido + visible * tapa;
  return (
    <>
      <EnParte desde={0} hasta={encendido}>
        <Pintado trozos={trozos} paleta={ENCENDIDO} mascara="pone" />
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
