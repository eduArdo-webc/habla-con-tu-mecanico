import type { CSSProperties, ReactNode } from "react";
import { ROTULO, TEXTO } from "./fuentes.ts";
import { avance, type Texto } from "./guion.ts";
import { ANCHO, COLOR } from "./tema.ts";

type Punto = [x: number, y: number];

const CAMBIO = 0.3; // segundos que tarda un texto en aparecer o irse

/** Qué tan visible está un texto que dura de `desde` a `hasta`. */
export const visible = (s: number, [desde, hasta]: readonly [number, number]) =>
  Math.min(avance(s, [desde, desde + CAMBIO]), 1 - avance(s, [hasta - CAMBIO, hasta]));

type EtiquetaProps = {
  texto: string;
  opacidad: number;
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
export const Etiqueta: React.FC<EtiquetaProps> = ({
  texto,
  opacidad,
  x,
  y,
  ancho,
  salida,
  llegadas,
}) => {
  const lineas = llegadas.map(([a, b]) => `M${salida[0]} ${salida[1]}L${a} ${b}`).join("");
  return (
    <g strokeLinecap="round" opacity={opacidad}>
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

/** Marca de medida: una línea con topes en las dos orillas. */
export const Medida: React.FC<{ opacidad: number; de: Punto; a: Punto }> = ({
  opacidad,
  de,
  a,
}) => {
  const largo = Math.hypot(a[0] - de[0], a[1] - de[1]);
  const angulo = (Math.atan2(a[1] - de[1], a[0] - de[0]) * 180) / Math.PI;
  return (
    <path
      d={`M0 0H${largo}M0 -26V26M${largo} -26V26`}
      transform={`translate(${de[0]} ${de[1]}) rotate(${angulo})`}
      stroke={COLOR.principalFuerte}
      strokeWidth={8}
      strokeLinecap="round"
      opacity={opacidad}
    />
  );
};

export type Veredicto = "bien" | "cuidado" | "peligro" | "alto";

const VEREDICTO = {
  bien: { fondo: COLOR.bien, tinta: COLOR.blanco },
  cuidado: { fondo: COLOR.cuidado, tinta: COLOR.tinta },
  peligro: { fondo: COLOR.peligro, tinta: COLOR.blanco },
  alto: { fondo: COLOR.peligro, tinta: COLOR.blanco }, // cuando hay que hacer algo ya: un tache diría "no lo hagas"
} as const;

/** Palomita, llave de taller, tache o signo de admiración, en un cuadro de 100 × 100. */
const Icono: React.FC<{ tipo: Veredicto }> = ({ tipo }) => {
  const { tinta } = VEREDICTO[tipo];
  if (tipo === "cuidado") {
    return (
      <path
        transform="rotate(45 50 50)"
        fill={tinta}
        d="M41 6V24a9 9 0 0 0 18 0V6A21 21 0 0 1 59 43V86a9 9 0 0 1 -18 0V43A21 21 0 0 1 41 6Z"
      />
    );
  }
  if (tipo === "alto") {
    return (
      <path
        fill={tinta}
        d="M36 26a14 14 0 0 1 28 0L59 50a9 9 0 0 1 -18 0ZM50 67a11.5 11.5 0 1 0 .01 0Z"
      />
    );
  }
  return (
    <path
      d={tipo === "bien" ? "M20 53L41 73L80 29" : "M26 26L74 74M74 26L26 74"}
      stroke={tinta}
      strokeWidth={15}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
};

/** Sello redondo con el icono del veredicto. */
export const Sello: React.FC<{ tipo: Veredicto; centro: Punto; aparece: number }> = ({
  tipo,
  centro,
  aparece,
}) => (
  <g
    opacity={aparece}
    transform={`translate(${centro[0]} ${centro[1]}) scale(${0.8 + 0.2 * aparece})`}
  >
    <circle r={66} fill={VEREDICTO[tipo].fondo} stroke={COLOR.blanco} strokeWidth={8} />
    <g transform="translate(-45 -45) scale(0.9)">
      <Icono tipo={tipo} />
    </g>
  </g>
);

const estiloTitulo: CSSProperties = {
  position: "absolute",
  left: 64,
  top: 56,
  width: ANCHO - 128,
  fontFamily: ROTULO,
  fontSize: 104,
  lineHeight: 1,
  color: COLOR.principalFuerte,
  whiteSpace: "pre",
};

export const Titulo: React.FC<{
  renglones: Texto["renglones"];
  opacidad: number;
  children?: ReactNode;
}> = ({ renglones, opacidad, children }) => (
  <div style={{ ...estiloTitulo, opacity: opacidad }}>
    {renglones.join("\n")}
    {children}
  </div>
);

/** Pastilla grande con el veredicto: color, icono y palabras. */
export const Pastilla: React.FC<{ tipo: Veredicto; texto: string; aparece: number }> = ({
  tipo,
  texto,
  aparece,
}) => (
  <div
    style={{
      display: "flex",
      width: "fit-content",
      alignItems: "center",
      gap: 18,
      marginTop: 28,
      padding: "18px 42px 18px 28px",
      whiteSpace: "nowrap",
      borderRadius: 999,
      background: VEREDICTO[tipo].fondo,
      color: VEREDICTO[tipo].tinta,
      fontSize: 78, // el veredicto más largo cabe justo en un renglón
      opacity: aparece,
      scale: String(0.94 + 0.06 * aparece),
      transformOrigin: "left center",
    }}
  >
    <svg width={84} height={84} viewBox="0 0 100 100">
      <Icono tipo={tipo} />
    </svg>
    <span style={{ position: "relative", top: 4 }}>{texto}</span>
  </div>
);
