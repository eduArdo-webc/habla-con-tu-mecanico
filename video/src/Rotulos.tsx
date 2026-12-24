import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ROTULO, TEXTO } from "./fuentes.ts";
import { COLOR } from "./tema.ts";

type Punto = [x: number, y: number];

type EtiquetaProps = {
  texto: string;
  /** Esquina de arriba a la izquierda y ancho de la caja, en píxeles. */
  x: number;
  y: number;
  ancho: number;
  /** De dónde salen las líneas y a qué puntos de la escena llegan. */
  salida: Punto;
  llegadas: Punto[];
};

const ALTO_CAJA = 88;

/** Etiqueta con líneas que siguen a su pieza. */
export const Etiqueta: React.FC<EtiquetaProps> = ({ texto, x, y, ancho, salida, llegadas }) => {
  const lineas = llegadas.map(([a, b]) => `M${salida[0]} ${salida[1]}L${a} ${b}`).join("");
  return (
    <g strokeLinecap="round">
      <path d={lineas} stroke={COLOR.blanco} strokeWidth={17} />
      {llegadas.map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r={17} fill={COLOR.blanco} />
      ))}
      <path d={lineas} stroke={COLOR.principalFuerte} strokeWidth={7} />
      {llegadas.map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r={10} fill={COLOR.principalFuerte} />
      ))}
      <rect
        x={x}
        y={y}
        width={ancho}
        height={ALTO_CAJA}
        rx={20}
        fill={COLOR.blanco}
        stroke={COLOR.principal}
        strokeWidth={5}
      />
      <text
        x={x + ancho / 2}
        y={y + 65}
        textAnchor="middle"
        fontFamily={TEXTO}
        fontWeight={700}
        fontSize={62}
        fill={COLOR.principalFuerte}
      >
        {texto}
      </text>
    </g>
  );
};

type TituloProps = {
  renglones: string[];
  /** Segundos en que aparece y desaparece; sin valor, se queda. */
  entra?: number;
  sale?: number;
};

const CAMBIO = 0.3;
const fijo = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const estiloTitulo: CSSProperties = {
  position: "absolute",
  left: 64,
  top: 56,
  fontFamily: ROTULO,
  fontSize: 104,
  lineHeight: 1,
  color: COLOR.principalFuerte,
  whiteSpace: "pre",
};

export const Titulo: React.FC<TituloProps> = ({ renglones, entra, sale }) => {
  const segundo = useCurrentFrame() / useVideoConfig().fps;
  const aparece =
    entra === undefined ? 1 : interpolate(segundo, [entra, entra + CAMBIO], [0, 1], fijo);
  const seVa = sale === undefined ? 1 : interpolate(segundo, [sale - CAMBIO, sale], [1, 0], fijo);
  return (
    <div style={{ ...estiloTitulo, opacity: Math.min(aparece, seVa) }}>{renglones.join("\n")}</div>
  );
};
