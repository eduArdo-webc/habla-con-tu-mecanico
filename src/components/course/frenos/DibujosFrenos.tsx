/** Dibujos de los tres puntos clave de la lección de frenos. Son adorno: la frase de al lado lo dice todo. */
type DibujoProps = { className?: string };

/** Balata nueva y balata gastada, vistas de canto: misma placa, distinto grosor. */
export function DibujoDesgaste({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      {/* Nueva */}
      <path
        className="fill-acento stroke-principal-fuerte"
        strokeWidth="4"
        strokeLinejoin="round"
        d="M16 18h22l8 8v44l-8 8H16Z"
      />
      <rect x="6" y="10" width="13" height="76" rx="3" className="fill-principal-fuerte" />

      <path
        className="stroke-principal"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        d="M54 48h13M61 41l7 7-7 7"
      />

      {/* Gastada: la línea punteada marca lo que ya se perdió */}
      <path
        className="stroke-borde-fuerte"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength="72"
        strokeDasharray="0 6"
        fill="none"
        d="M102 18h4l8 8v44l-8 8h-4"
      />
      <path
        className="fill-acento stroke-principal-fuerte"
        strokeWidth="4"
        strokeLinejoin="round"
        d="M84 18h12v60H84Z"
      />
      <rect x="76" y="10" width="13" height="76" rx="3" className="fill-principal-fuerte" />
    </svg>
  );
}

/** Disco de freno de frente, con la cara lisa: sin anillos ni rayas que parezcan surcos. */
export function DibujoDiscoLiso({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      <circle cx="60" cy="49" r="41" className="fill-superficie" />
      {/* Sombra suave en la orilla */}
      <path className="fill-borde" d="M89 19A41 41 0 1 1 31 77A42.5 42.5 0 0 0 89 19Z" />
      <circle
        cx="60"
        cy="48"
        r="41"
        className="stroke-principal-fuerte"
        strokeWidth="4"
        fill="none"
      />
      {/* Centro y sus cinco birlos */}
      <circle
        cx="60"
        cy="48"
        r="21"
        className="fill-apagado stroke-principal-fuerte"
        strokeWidth="4"
      />
      <circle cx="60" cy="48" r="6" className="fill-principal-fuerte" />
      <g className="fill-principal-fuerte">
        <circle cx="60" cy="35" r="3" />
        <circle cx="72.4" cy="44" r="3" />
        <circle cx="67.6" cy="58.5" r="3" />
        <circle cx="52.4" cy="58.5" r="3" />
        <circle cx="47.6" cy="44" r="3" />
      </g>
    </svg>
  );
}

/** Una rueda vista de frente: llanta, disco de canto y una balata a cada lado. */
function RuedaConFreno() {
  return (
    <>
      <rect x="3" y="38" width="16" height="52" rx="6" className="fill-principal-fuerte" />
      <rect
        x="30.5"
        y="48"
        width="7"
        height="38"
        rx="2"
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="3"
      />
      <path
        className="fill-acento stroke-principal-fuerte"
        strokeWidth="3"
        strokeLinejoin="round"
        d="M21.5 51h9v17h-9ZM37.5 51h9v17h-9Z"
      />
    </>
  );
}

/** Carro de frente con las dos ruedas del mismo eje; los dos frenos resaltan igual. */
export function DibujoEje({ className }: DibujoProps) {
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
      <RuedaConFreno />
      <g transform="matrix(-1 0 0 1 120 0)">
        <RuedaConFreno />
      </g>

      {/* Carrocería */}
      <path
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="4"
        strokeLinejoin="round"
        d="M10 41v-9c0-4 2-6 6-7l11-2 8-15c1-2 3-4 6-4h38c3 0 5 2 6 4l8 15 11 2c4 1 6 3 6 7v9c0 2-1 3-3 3H13c-2 0-3-1-3-3Z"
      />
      <path className="fill-principal-fuerte" d="M42 9h36c1 0 2 1 3 2l6 12H33l6-12c1-1 2-2 3-2Z" />
      <circle cx="22" cy="33.5" r="4.5" className="fill-principal" />
      <circle cx="98" cy="33.5" r="4.5" className="fill-principal" />
      <path
        className="stroke-principal"
        strokeWidth="4"
        strokeLinecap="round"
        d="M46 30h28M46 37h28"
      />
      {/* Eje que une las dos ruedas */}
      <path className="stroke-principal-fuerte" strokeWidth="6" d="M38 75h44M17 75h13M90 75h13" />
    </svg>
  );
}
