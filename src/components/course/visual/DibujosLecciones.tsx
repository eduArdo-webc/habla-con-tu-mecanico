/** Dibujos de los puntos clave de cinco lecciones. Son adorno: la frase de al lado lo dice todo. */
import type { ReactNode } from "react";

type DibujoProps = { className?: string };

const CONTORNO = "stroke-principal-fuerte";

function Lienzo({ className, children }: DibujoProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 120 96"
      className={className}
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type Lugar = { x: number; y: number };

function Palomita({ x, y }: Lugar) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" className="fill-bien stroke-suave" strokeWidth="3" />
      <path d="M-5.5 .5l4 4 7-8" className="stroke-superficie" strokeWidth="4" fill="none" />
    </g>
  );
}

function Tache({ x, y }: Lugar) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" className="fill-peligro stroke-suave" strokeWidth="3" />
      <path d="M-4.5-4.5l9 9m0-9l-9 9" className="stroke-superficie" strokeWidth="4" />
    </g>
  );
}

function Llave({ x, y, giro = 0, escala = 1 }: Lugar & { giro?: number; escala?: number }) {
  const forma = "M-8-24a9 9 0 1 0 16 0M0-10v34";
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`} fill="none">
      <path d={forma} className={CONTORNO} strokeWidth="13" />
      <path d={forma} className="stroke-superficie" strokeWidth="5.5" />
    </g>
  );
}

function Disco({ x, y, escala = 1 }: Lugar & { escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <circle r="18" className={`fill-superficie ${CONTORNO}`} strokeWidth="4" />
      <circle r="8" className={`fill-apagado ${CONTORNO}`} strokeWidth="3.5" />
    </g>
  );
}

/** Balata de frente: aquí va el rosa. */
function Balata({ x, y, giro = 0, escala = 1 }: Lugar & { giro?: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
      <path
        d="M-22-6c13-10 31-10 44 0l-6 20c-9-7-23-7-32 0Z"
        className={`fill-acento ${CONTORNO}`}
        strokeWidth="5"
      />
      <path d="M0-12V7" className={CONTORNO} strokeWidth="4" />
    </g>
  );
}

/** Garrafa de aceite con su gota. */
function Aceite({ x, y }: Lugar) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="9" y="0" width="17" height="11" rx="2" className="fill-principal-fuerte" />
      <path
        d="M10 13h15l19 14c2 2 3 4 3 6v40c0 3-2 5-5 5H5c-3 0-5-2-5-5V29c0-3 1-5 3-7Z"
        className={`fill-principal ${CONTORNO}`}
        strokeWidth="4"
      />
      <path
        d="M23 34c7 9 11 14 11 20a11 11 0 0 1-22 0c0-6 4-11 11-20Z"
        className="fill-superficie"
      />
    </g>
  );
}

const MOTOR = "M-13-8h6v-4h-3v-5H8v5H5v4h6l5 5h3v-4h5v18h-5V7h-3L10 13H-6l-6-6h-4v5h-5V-6h5v4h3Z";

/* Partes básicas del carro */

/** Carro desde arriba, con el frente a la izquierda: motor y caja mueven las llantas delanteras. */
export function DibujoFuerza({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path
        d="M20 11h80c10 0 15 6 15 15v44c0 9-5 15-15 15H20C9 83 4 71 4 48s5-35 16-37Z"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M62 21l11 6v42l-11 6c4-15 4-39 0-54Z" className="fill-principal-fuerte" />
      <path d="M106 26l-6 4v36l6 4Z" className="fill-principal-fuerte" />
      <g className="fill-borde-fuerte">
        <rect x="80" y="3" width="24" height="13" rx="4" />
        <rect x="80" y="80" width="24" height="13" rx="4" />
      </g>
      <g className="fill-principal-fuerte">
        <rect x="18" y="2" width="32" height="15" rx="4" />
        <rect x="18" y="79" width="32" height="15" rx="4" />
      </g>
      <path
        d="M34 38V24M25 31l9-9 9 9M34 60v12M25 65l9 9 9-9"
        className="stroke-principal"
        strokeWidth="6"
        fill="none"
      />
      <rect x="17" y="36" width="34" height="16" rx="3" className="fill-principal-fuerte" />
      <path d="M25 41v6M34 41v6M43 41v6" className="stroke-superficie" strokeWidth="4" />
      <path d="M20 54h28l-5 8H25Z" className="fill-borde-fuerte" />
    </Lienzo>
  );
}

export function DibujoRecarga({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      {/* Batería */}
      <path d="M13 38h10M41 38h10" className={CONTORNO} strokeWidth="9" />
      <rect
        x="4"
        y="42"
        width="56"
        height="46"
        rx="4"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M36 48L20 67h10l-4 15 17-20H33Z" className="fill-principal" />
      {/* Alternador */}
      <path d="M94 40v48" className={CONTORNO} strokeWidth="12" />
      <circle cx="94" cy="64" r="20" className={`fill-apagado ${CONTORNO}`} strokeWidth="4" />
      <g className={CONTORNO} strokeWidth="4">
        <path d="M94 49v5M94 74v5M79 64h5M104 64h5M83.4 53.4l3.5 3.5M101 71l3.5 3.5M83.4 74.6l3.5-3.5M101 57l3.5-3.5" />
      </g>
      <circle cx="94" cy="64" r="6" className="fill-principal-fuerte" />
      {/* La carga va del alternador a la batería */}
      <path
        d="M92 28C84 8 46 6 33 24M31 13l1 13 13-2"
        className="stroke-principal"
        strokeWidth="5.5"
        fill="none"
      />
    </Lienzo>
  );
}

export function DibujoAnticongelante({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      {/* Garrafa de anticongelante */}
      <rect x="10" y="6" width="17" height="11" rx="2" className="fill-principal-fuerte" />
      <path
        d="M11 19h15l19 13c2 2 3 3 3 6v44c0 3-2 5-5 5H9c-3 0-5-2-5-5V32c0-3 1-5 3-7Z"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      <path
        d="M25 40v28M13 47l24 14M37 47L13 61M21 41l4 4 4-4M21 67l4-4 4 4"
        className="stroke-principal"
        strokeWidth="4"
        fill="none"
      />
      <Palomita x={44} y={80} />
      {/* Llave de agua */}
      <path
        d="M66 34h16v-6h12v6h4c11 0 17 7 17 17v6h-15v-5c0-3-1-4-4-4H66Z"
        className={`fill-apagado ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M88 27v-9M78 16h20" className={CONTORNO} strokeWidth="6" />
      <path d="M64 29v24" className={CONTORNO} strokeWidth="6" />
      <path
        d="M107 65c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13Z"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="3.5"
      />
      <Tache x={80} y={74} />
    </Lienzo>
  );
}

/* Testigos del tablero */

export function DibujoAviso({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <rect x="4" y="16" width="112" height="64" rx="14" className="fill-principal-fuerte" />
      {/* Direccional, en verde */}
      <path
        d="M14 48l19-18v11h17v14H33v11Z"
        className="fill-bien-borde stroke-bien-borde"
        strokeWidth="3"
      />
      {/* Luces altas: el azul no existe en los colores del sitio y solo se usa aquí */}
      <g fill="none" stroke="#5B9BFF" strokeWidth="5">
        <path d="M86 32h4c10 0 16 7 16 16s-6 16-16 16h-4c-3-10-3-22 0-32Z" fill="#5B9BFF" />
        <path d="M63 33h13M61 43h13M61 53h13M63 63h13" />
      </g>
    </Lienzo>
  );
}

export function DibujoRevisar({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <rect x="4" y="8" width="74" height="78" rx="14" className="fill-principal-fuerte" />
      {/* Presión de llantas, en amarillo */}
      <g className="stroke-cuidado" fill="none" strokeWidth="6">
        <path d="M27 24c-14 14-14 28-3 40h34c11-12 11-26-3-40" />
        <path d="M41 26v18M41 54v.1" />
        <path d="M27 65v6M36 65v6M46 65v6M55 65v6" strokeWidth="5" />
      </g>
      <Llave x={91} y={54} giro={22} escala={1.15} />
    </Lienzo>
  );
}

export function DibujoEscaner({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path d="M62 74h16c14 0 20-6 20-18V44" className={CONTORNO} strokeWidth="5" fill="none" />
      {/* Conector */}
      <path d="M78 20h38l-6 24H84Z" className={`fill-superficie ${CONTORNO}`} strokeWidth="4" />
      <path
        d="M87 28h.1M94 28h.1M101 28h.1M108 28h.1M89 36h.1M95 36h.1M101 36h.1M106 36h.1"
        className={CONTORNO}
        strokeWidth="4"
      />
      {/* Escáner */}
      <rect
        x="6"
        y="4"
        width="62"
        height="88"
        rx="9"
        className={`fill-principal ${CONTORNO}`}
        strokeWidth="4"
      />
      <rect x="13" y="12" width="48" height="48" rx="4" className="fill-principal-fuerte" />
      <path
        d={MOTOR}
        transform="translate(36 31) scale(.85)"
        className="stroke-cuidado"
        strokeWidth="4.5"
        fill="none"
      />
      <path d="M21 51h7M34 51h5M45 51h8" className="stroke-superficie" strokeWidth="4.5" />
      <g className="fill-superficie">
        <circle cx="21" cy="76" r="5" />
        <circle cx="37" cy="76" r="5" />
        <circle cx="53" cy="76" r="5" />
      </g>
    </Lienzo>
  );
}

/* Servicio y afinación */

export function DibujoMenor({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <Aceite x={8} y={9} />
      {/* Filtro de aceite */}
      <path
        d="M70 31v45c0 7 9 12 20 12s20-5 20-12V31Z"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M70 42c8 7 32 7 40 0v18c-8 7-32 7-40 0Z" className="fill-principal" />
      <path d="M80 73v7M90 75v7M100 73v7" className={CONTORNO} strokeWidth="4" />
      <ellipse
        cx="90"
        cy="31"
        rx="20"
        ry="10"
        className={`fill-apagado ${CONTORNO}`}
        strokeWidth="4"
      />
      <ellipse cx="90" cy="31" rx="7" ry="3.5" className="fill-principal-fuerte" />
    </Lienzo>
  );
}

export function DibujoMayor({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      {/* Filtro de aire */}
      <rect
        x="4"
        y="6"
        width="68"
        height="38"
        rx="5"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="6"
      />
      <path
        d="M16 14v22M25 14v22M34 14v22M43 14v22M52 14v22M61 14v22"
        className="stroke-principal"
        strokeWidth="4"
      />
      {/* Filtro de cabina */}
      <path
        d="M6 82V62l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6v20l-8 6-8-6-8 6-8-6-8 6-8-6-8 6Z"
        className={`fill-apagado ${CONTORNO}`}
        strokeWidth="4"
      />
      <path
        d="M14 57v30M22 62v20M30 57v30M38 62v20M46 57v30M54 62v20M62 57v30"
        className={CONTORNO}
        strokeWidth="2.5"
      />
      {/* Bujía */}
      <path d="M99 6v8" className={CONTORNO} strokeWidth="8" />
      <path d="M93 14h12l3 26H90Z" className={`fill-superficie ${CONTORNO}`} strokeWidth="4" />
      <path d="M95 23h8M94 31h10" className={CONTORNO} strokeWidth="3" />
      <rect x="84" y="40" width="30" height="14" rx="3" className="fill-principal-fuerte" />
      <path d="M90 56h18v20H90Z" className={`fill-apagado ${CONTORNO}`} strokeWidth="4" />
      <path d="M91 63h16M91 70h16" className={CONTORNO} strokeWidth="3" />
      <path d="M99 78v4M108 76v14h-9" className={CONTORNO} strokeWidth="4.5" fill="none" />
    </Lienzo>
  );
}

export function DibujoAditivos({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <Aceite x={6} y={7} />
      <Palomita x={52} y={77} />
      {/* Botellita de aditivo, a un lado */}
      <g transform="rotate(10 94 60)">
        <rect x="87" y="22" width="12" height="13" rx="2" className="fill-borde-fuerte" />
        <path
          d="M87 36h12c0 7 9 8 9 17v27c0 3-2 5-5 5H83c-3 0-5-2-5-5V53c0-9 9-10 9-17Z"
          className="fill-superficie stroke-borde-fuerte"
          strokeWidth="4"
        />
        <path d="M78 57h30v15H78Z" className="fill-apagado" />
      </g>
      <Tache x={104} y={77} />
    </Lienzo>
  );
}

/* Cómo leer una cotización */

export function DibujoPiezas({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <rect
        x="8"
        y="4"
        width="88"
        height="88"
        rx="6"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      {/* Dos discos y una balata, cada uno en su renglón */}
      <Disco x={40} y={27} escala={0.72} />
      <Disco x={28} y={27} escala={0.72} />
      <path d="M61 22h26M61 33h15" className="stroke-borde-fuerte" strokeWidth="5" />
      <path d="M10 48h84" className="stroke-borde" strokeWidth="3" />
      <Balata x={34} y={68} escala={0.85} />
      <path d="M61 63h20M61 74h10" className="stroke-borde-fuerte" strokeWidth="5" />
      {/* Sello de calidad */}
      <path d="M88 74l-4 19 11-5 11 5-4-19Z" className="fill-principal-fuerte" />
      <circle cx="95" cy="66" r="18" className="fill-principal stroke-superficie" strokeWidth="3" />
      <path
        d="M95 54l3.7 7.5 8.3 1.2-6 5.8 1.4 8.2-7.4-3.9-7.4 3.9 1.4-8.2-6-5.8 8.3-1.2Z"
        className="fill-superficie"
      />
    </Lienzo>
  );
}

export function DibujoManoDeObra({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <g className={`fill-superficie ${CONTORNO}`} strokeWidth="4">
        <rect x="4" y="14" width="46" height="68" rx="7" />
        <rect x="70" y="14" width="46" height="68" rx="7" />
      </g>
      <path d="M60 8v80" className="stroke-principal" strokeWidth="4" strokeDasharray="6 9" />
      <Disco x={27} y={39} escala={0.88} />
      <Llave x={93} y={41} giro={35} escala={0.68} />
      <path d="M15 68h24M81 68h24" className="stroke-borde-fuerte" strokeWidth="5" />
    </Lienzo>
  );
}

/** El amortiguador y su base salen juntos: una sola mano de obra; la segunda se tacha. */
export function DibujoJuntas({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      {/* Base */}
      <path d="M31 4v8" className={CONTORNO} strokeWidth="6" />
      <path d="M12 20l8-9h22l8 9Z" className={`fill-principal ${CONTORNO}`} strokeWidth="4" />
      {/* Amortiguador con su resorte */}
      <path d="M31 22v32" className="stroke-borde-fuerte" strokeWidth="7" />
      <rect x="23" y="56" width="16" height="28" rx="3" className="fill-principal-fuerte" />
      <circle cx="31" cy="86" r="5" className={`fill-superficie ${CONTORNO}`} strokeWidth="4" />
      <path d="M15 29l32 7M15 39l32 7M15 49l32 7" className={CONTORNO} strokeWidth="9" />
      <path d="M15 29l32 7M15 39l32 7M15 49l32 7" className="stroke-superficie" strokeWidth="3.5" />
      <Llave x={70} y={50} escala={0.9} />
      <g opacity=".45">
        <Llave x={104} y={50} escala={0.9} />
      </g>
      <Tache x={104} y={56} />
    </Lienzo>
  );
}

/* Tus derechos como cliente */

export function DibujoOrden({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <rect x="6" y="10" width="68" height="82" rx="7" className="fill-principal-fuerte" />
      <rect x="13" y="18" width="54" height="67" rx="2" className="fill-superficie" />
      <rect x="25" y="4" width="30" height="13" rx="4" className="fill-borde-fuerte" />
      {/* Carro */}
      <path
        d="M19 45v-7c0-2 1-3 3-3l7-1 6-8h13l7 8 4 1c2 0 3 1 3 3v7Z"
        className="fill-principal"
      />
      <path d="M33 34l4-5h9l4 5Z" className="fill-superficie" />
      <g className="fill-principal-fuerte stroke-superficie" strokeWidth="2">
        <circle cx="29" cy="45" r="5" />
        <circle cx="52" cy="45" r="5" />
      </g>
      <path d="M21 59h38" className="stroke-borde-fuerte" strokeWidth="5" />
      {/* Firma */}
      <path
        d="M21 75c5-9 9-9 8-2s5 4 8-1 5 2 8 2h12"
        className="stroke-principal"
        strokeWidth="4"
        fill="none"
      />
      {/* Llave del carro */}
      <path d="M97 48v36M99 70h9M99 81h9" className={CONTORNO} strokeWidth="6" />
      <rect
        x="84"
        y="18"
        width="26"
        height="34"
        rx="9"
        className={`fill-principal ${CONTORNO}`}
        strokeWidth="4"
      />
      <circle cx="97" cy="28" r="4" className="fill-superficie" />
      <path d="M93 41h8" className="stroke-superficie" strokeWidth="4" />
    </Lienzo>
  );
}

export function DibujoPiezasViejas({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      {/* Interior de la caja */}
      <path d="M22 50l8-12h60l8 12Z" className={`fill-borde-fuerte ${CONTORNO}`} strokeWidth="4" />
      {/* Disco rayado y balata gastada */}
      <circle cx="42" cy="38" r="22" className={`fill-apagado ${CONTORNO}`} strokeWidth="4" />
      <circle cx="42" cy="38" r="8" className={`fill-superficie ${CONTORNO}`} strokeWidth="4" />
      <path
        d="M27 38a15 15 0 0 1 10-14M49 24.5a15 15 0 0 1 8 11"
        className="stroke-borde-fuerte"
        strokeWidth="3"
        fill="none"
      />
      <Balata x={80} y={31} giro={24} escala={1.05} />
      {/* Caja */}
      <path
        d="M22 50h76v36c0 3-2 5-5 5H27c-3 0-5-2-5-5Z"
        className={`fill-superficie ${CONTORNO}`}
        strokeWidth="4"
      />
      <path
        d="M22 50L5 62l5 8 12-7M98 50l17 12-5 8-12-7"
        className={`fill-apagado ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M52 50h16v14H52Z" className="fill-apagado" />
    </Lienzo>
  );
}

export function DibujoPapeles({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path d="M10 86V28c0-3 2-5 5-5h24l8 9h58c3 0 5 2 5 5v49Z" className="fill-principal-fuerte" />
      <g className={`fill-superficie ${CONTORNO}`} strokeWidth="4">
        <rect x="22" y="12" width="38" height="60" rx="3" transform="rotate(-6 41 42)" />
        <rect x="50" y="6" width="38" height="60" rx="3" />
      </g>
      <path d="M29 25l20-2M58 18h22M58 28h14" className="stroke-borde-fuerte" strokeWidth="4.5" />
      {/* Mensaje */}
      <path
        d="M84 16h24c3 0 5 2 5 5v13c0 3-2 5-5 5H98l-8 8v-8h-6c-3 0-5-2-5-5V21c0-3 2-5 5-5Z"
        className={`fill-apagado ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M88 27.5h.1M96 27.5h.1M104 27.5h.1" className={CONTORNO} strokeWidth="5" />
      {/* Frente de la carpeta, con el escudo de respaldo */}
      <path
        d="M4 48h112l-6 40c0 2-2 4-5 4H15c-3 0-5-2-5-4Z"
        className={`fill-principal ${CONTORNO}`}
        strokeWidth="4"
      />
      <path d="M60 53l14 4v11c0 9-6 15-14 19-8-4-14-10-14-19V57Z" className="fill-superficie" />
      <path d="M53 69l5 5 9-10" className="stroke-principal" strokeWidth="4.5" fill="none" />
    </Lienzo>
  );
}
