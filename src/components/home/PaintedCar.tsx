function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy="196" r="36" className="fill-principal-fuerte" />
      <g
        className="motion-safe:animate-rodar"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        <circle cx={cx} cy="196" r="20" className="fill-superficie" />
        <circle cx={cx} cy="196" r="6" className="fill-principal-fuerte" />
        <path
          d={`M${cx} 180v8M${cx} 204v8M${cx - 16} 196h8M${cx + 8} 196h8`}
          className="stroke-principal-fuerte"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** Sedán pintado a mano que "habla". Solo decorativo; se estaciona una vez al cargar. */
export function PaintedCar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 470 232"
      className={`block overflow-visible ${className ?? ""}`}
      aria-hidden="true"
    >
      <g className="motion-safe:animate-estacionar">
        {/* Globo de diálogo */}
        <path
          className="fill-principal"
          d="M26 6h86a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16H92l4 24-28-24H26a16 16 0 0 1-16-16V22A16 16 0 0 1 26 6Z"
        />
        <text
          x="69"
          y="62"
          textAnchor="middle"
          className="fill-superficie font-rotulo"
          fontSize="50"
        >
          ¿?
        </text>

        {/* Carrocería */}
        <path
          className="fill-superficie stroke-principal-fuerte"
          strokeWidth="7"
          strokeLinejoin="round"
          d="M20 186v-40c0-12 7-19 20-21l98-13 46-44c5-5 11-7 18-7h110c8 0 14 2 19 8l42 43 62 6c12 1 19 8 19 20v48c0 6-4 10-10 10H30c-6 0-10-4-10-10Z"
        />
        {/* Franja inferior */}
        <path className="fill-principal" d="M24 164h426v22a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6Z" />
        {/* Ventanas */}
        <path className="fill-principal-fuerte" d="M160 112l34-33c3-3 6-4 10-4h42v37Z" />
        <path className="fill-principal-fuerte" d="M258 75h50c5 0 8 1 11 4l33 33h-94Z" />
        <path
          className="stroke-acento"
          strokeWidth="5"
          strokeLinecap="round"
          d="M196 103l16-17M284 103l16-17"
        />
        {/* Puertas y manijas */}
        <path
          className="stroke-principal-fuerte"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          d="M252 114v74M156 116v50M352 116c2 20-2 34-14 48M222 130h16M322 130h16"
        />
        {/* Faro y calavera */}
        <path
          className="fill-acento stroke-principal-fuerte"
          strokeWidth="4"
          d="M22 134h22v18H20Z"
        />
        <path
          className="fill-acento stroke-principal-fuerte"
          strokeWidth="4"
          d="M436 130h16v22h-16Z"
        />

        <Wheel cx={106} />
        <Wheel cx={370} />
      </g>
    </svg>
  );
}
