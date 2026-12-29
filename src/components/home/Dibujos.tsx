/** Dibujos del inicio. Solo acompañan: el texto de al lado dice lo mismo. */
type DibujoProps = { className?: string };

const TRAZO = {
  strokeWidth: 4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

/** Una cotización con un concepto señalado y el semáforo del Revisor. */
export function DibujoCotizacion({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 330 200" className={className} aria-hidden="true" fill="none">
      <path
        className="fill-superficie stroke-principal-fuerte"
        {...TRAZO}
        d="M20 14h106l26 26v146H20Z"
      />
      <path className="fill-acento stroke-principal-fuerte" {...TRAZO} d="M126 14v26h26Z" />
      <path
        className="stroke-principal-fuerte"
        strokeWidth="8"
        strokeLinecap="round"
        d="M40 44h52"
      />
      <path
        className="stroke-borde-fuerte"
        strokeWidth="5"
        strokeLinecap="round"
        d="M40 76h44M40 100h56M40 124h38"
      />
      <g className="fill-principal-fuerte font-texto font-bold" fontSize="17">
        <text x="112" y="82">
          $
        </text>
        <text x="112" y="106">
          $
        </text>
        <text x="112" y="130">
          $
        </text>
      </g>
      <path className="stroke-borde-fuerte" strokeWidth="2" d="M40 148h92" />
      <path
        className="stroke-principal-fuerte"
        strokeWidth="6"
        strokeLinecap="round"
        d="M40 166h30"
      />
      <path className="stroke-principal" strokeWidth="3" d="M131 100h105" />
      <circle className="stroke-principal" strokeWidth="4" cx="117" cy="100" r="13" />
      <rect className="fill-tinta" x="236" y="14" width="68" height="172" rx="18" />
      {/* Luces del semáforo: el rojo y el verde encendidos no tienen color con nombre */}
      <circle cx="270" cy="48" r="21" fill="#E5392F" />
      <circle className="fill-cuidado" cx="270" cy="100" r="21" />
      <circle cx="270" cy="152" r="21" fill="#1B8A43" />
      <path
        className="stroke-superficie"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m260 152 7 7 13-14M270 38v11M270 57v1M270 90v11M270 109v1"
      />
    </svg>
  );
}

/** Un globo pregunta y otro contesta. */
export function DibujoPregunta({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true" fill="none">
      <path
        className="fill-principal"
        d="M20 8h70a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H36L20 76V62a12 12 0 0 1-12-12V20A12 12 0 0 1 20 8Z"
      />
      <path
        className="stroke-superficie"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M46 28a9 9 0 1 1 12 8.5c-2.5 1-3 2.5-3 5M55 50v.5"
      />
      <path
        className="fill-suave stroke-principal-fuerte"
        {...TRAZO}
        d="M78 58h60a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12v12l-15-12H78a12 12 0 0 1-12-12V70a12 12 0 0 1 12-12Z"
      />
      <path
        className="stroke-principal"
        strokeWidth="5"
        strokeLinecap="round"
        d="M84 74h48M84 88h30"
      />
    </svg>
  );
}

/** Una lección con video y su palomita. */
export function DibujoLeccion({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true" fill="none">
      <rect
        className="fill-acento stroke-principal-fuerte"
        {...TRAZO}
        x="30"
        y="8"
        width="112"
        height="78"
        rx="9"
      />
      <rect
        className="fill-superficie stroke-principal-fuerte"
        {...TRAZO}
        x="14"
        y="24"
        width="112"
        height="78"
        rx="9"
      />
      <circle className="fill-principal" cx="70" cy="60" r="21" />
      <path className="fill-superficie" d="m64 49 18 11-18 11Z" />
      <path className="stroke-borde" strokeWidth="5" strokeLinecap="round" d="M28 92h84" />
      <path className="stroke-principal" strokeWidth="5" strokeLinecap="round" d="M28 92h46" />
      <circle
        className="fill-principal-fuerte stroke-superficie"
        strokeWidth="4"
        cx="132"
        cy="96"
        r="17"
      />
      <path
        className="stroke-superficie"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m124 96 6 6 10-11"
      />
    </svg>
  );
}

/** Un solo precio que se separa en dos: la refacción y la mano de obra. */
export function DibujoPreciosSeparados({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 300 130" className={className} aria-hidden="true" fill="none">
      <g className="fill-superficie stroke-principal-fuerte" {...TRAZO}>
        <rect x="8" y="30" width="84" height="70" rx="9" />
        <rect x="166" y="6" width="126" height="54" rx="9" />
        <rect x="166" y="70" width="126" height="54" rx="9" />
      </g>
      <path
        className="stroke-principal"
        strokeWidth="4"
        strokeLinecap="round"
        d="M104 65h18m0 0c14 0 10-31 26-31h10m-36 31c14 0 10 31 26 31h10"
      />
      <circle className="fill-acento stroke-principal-fuerte" {...TRAZO} cx="194" cy="33" r="17" />
      <circle className="fill-principal-fuerte" cx="194" cy="33" r="5" />
      <path
        className="fill-acento stroke-principal-fuerte"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(176 79) scale(1.5)"
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
      />
      <g className="fill-principal-fuerte font-texto font-bold" textAnchor="middle" fontSize="28">
        <text x="50" y="80" fontSize="42">
          $
        </text>
        <text x="256" y="43">
          $
        </text>
        <text x="256" y="107">
          $
        </text>
      </g>
    </svg>
  );
}

const ICONO = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function IconoHumo({ className }: DibujoProps) {
  return (
    <svg {...ICONO} className={className}>
      <path d="M6 21c-3-3 2-5 0-8s2-5 0-9M12 21c-3-3 2-5 0-8s2-5 0-9M18 21c-3-3 2-5 0-8s2-5 0-9" />
    </svg>
  );
}

/** El testigo de frenos del tablero. */
export function IconoFreno({ className }: DibujoProps) {
  return (
    <svg {...ICONO} className={className}>
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 9v3.5M12 15v.01M4.5 5a10 10 0 0 0 0 14M19.5 5a10 10 0 0 1 0 14" />
    </svg>
  );
}
