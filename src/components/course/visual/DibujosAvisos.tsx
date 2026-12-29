import type { ReactNode } from "react";

interface DibujoProps {
  className?: string;
}

/** Adornos del aviso o consejo principal de cada lección: el texto de al lado lo dice todo. */
function Lienzo({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 110 96"
      className={className}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** El pedal del freno que se va hasta el fondo. */
export function DibujoPedal({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path d="M6 88h98" className="stroke-peligro-fuerte" strokeWidth="5" />
      <path d="M78 8C74 44 62 60 40 74" className="stroke-peligro-fuerte" strokeWidth="7" />
      <path
        d="m16 72 34-6 4 12-34 7Z"
        className="fill-peligro stroke-peligro-fuerte"
        strokeWidth="4"
      />
      <path d="M26 18v28m-10-10 10 11 10-11" className="stroke-peligro" strokeWidth="6" />
    </Lienzo>
  );
}

/** El testigo rojo de temperatura. */
export function DibujoTemperatura({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <circle
        cx="55"
        cy="48"
        r="42"
        className="fill-peligro stroke-peligro-fuerte"
        strokeWidth="5"
      />
      <g className="stroke-superficie">
        <path d="M50 22v32" strokeWidth="9" />
        <path d="M62 24h11M62 34h9M62 44h11" strokeWidth="5" />
        <path d="M24 72q8-7 15.5 0t15.5 0 15.5 0 15.5 0" strokeWidth="5" />
      </g>
      <circle cx="50" cy="56" r="9" className="fill-superficie" />
    </Lienzo>
  );
}

/** Batería conectada al medidor. */
export function DibujoMedir({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path d="M18 40C18 8 60 2 78 18" className="stroke-peligro" strokeWidth="4" />
      <path d="M46 40C46 24 60 24 78 30" className="stroke-principal-fuerte" strokeWidth="4" />
      <path d="M12 42h12M40 42h12" className="stroke-principal-fuerte" strokeWidth="9" />
      <rect
        x="5"
        y="48"
        width="54"
        height="40"
        rx="5"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="5"
      />
      <path d="M12 68h12M18 62v12M41 68h11" className="stroke-principal" strokeWidth="4" />
      <rect
        x="70"
        y="12"
        width="36"
        height="76"
        rx="8"
        className="fill-principal stroke-principal-fuerte"
        strokeWidth="5"
      />
      <rect x="78" y="22" width="20" height="16" rx="3" className="fill-superficie" />
      <path d="M83 33l5-6 4 5" className="stroke-principal-fuerte" strokeWidth="3" />
      <circle cx="88" cy="62" r="11" className="fill-superficie" />
      <path d="M88 62l5-6" className="stroke-principal-fuerte" strokeWidth="4" />
    </Lienzo>
  );
}

/** El manual del carro, con su palomita. */
export function DibujoManual({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path
        d="M20 8h58v80H20q-8 0-8-9V17q0-9 8-9Z"
        className="fill-principal stroke-principal-fuerte"
        strokeWidth="5"
      />
      <path d="M12 79q0-9 8-9h58" className="stroke-principal-fuerte" strokeWidth="5" />
      <path d="M21 79h57" className="stroke-superficie" strokeWidth="6" strokeLinecap="butt" />
      <rect x="26" y="20" width="40" height="34" rx="5" className="fill-superficie" />
      <path
        d="M32 43v-5l4-1 4-8h12l4 8 4 1v5Z"
        className="fill-principal-fuerte stroke-principal-fuerte"
        strokeWidth="2"
      />
      <circle
        cx="39"
        cy="44"
        r="4"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="3"
      />
      <circle
        cx="53"
        cy="44"
        r="4"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="3"
      />
      <circle cx="86" cy="66" r="17" className="fill-bien stroke-superficie" strokeWidth="5" />
      <path d="m79 67 5 5 9-10" className="stroke-superficie" strokeWidth="5" />
    </Lienzo>
  );
}

/** Una hoja con cada precio en su renglón. */
export function DibujoDesglose({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <path
        d="M16 6h60l18 18v66H16Z"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="5"
      />
      <path d="M76 6v18h18" className="stroke-principal-fuerte" strokeWidth="5" />
      {[40, 57, 74].map((y) => (
        <g key={y}>
          <circle cx="30" cy={y} r="5" className="fill-principal" />
          <path d={`M42 ${y}h20`} className="stroke-borde-fuerte" strokeWidth="5" />
          <text
            x="78"
            y={y + 6}
            textAnchor="middle"
            className="fill-principal-fuerte font-texto text-[18px] font-bold"
          >
            $
          </text>
        </g>
      ))}
    </Lienzo>
  );
}

/** El taller avisa el precio en el celular y tú decides. */
export function DibujoPermiso({ className }: DibujoProps) {
  return (
    <Lienzo className={className}>
      <rect
        x="24"
        y="5"
        width="62"
        height="86"
        rx="10"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="5"
      />
      <path
        d="M36 17h38q4 0 4 4v20q0 4-4 4H46l-9 8v-8h-1q-4 0-4-4V21q0-4 4-4Z"
        className="fill-principal"
      />
      <text
        x="55"
        y="39"
        textAnchor="middle"
        className="fill-superficie font-texto text-[23px] font-bold"
      >
        $
      </text>
      <circle cx="42" cy="70" r="11" className="fill-bien" />
      <path d="m37 71 4 4 7-8" className="stroke-superficie" strokeWidth="4" />
      <circle cx="69" cy="70" r="11" className="fill-peligro" />
      <path d="m65 66 8 8m0-8-8 8" className="stroke-superficie" strokeWidth="4" />
    </Lienzo>
  );
}
