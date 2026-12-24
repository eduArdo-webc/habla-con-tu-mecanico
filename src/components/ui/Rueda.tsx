/**
 * Señal de "sigo trabajando"; siempre lleva un texto al lado. En className van el tamaño y el
 * color: "h-9 w-9 text-principal-fuerte" sobre claro; dentro de un botón toma el de su letra.
 */
export function Rueda({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`shrink-0 motion-safe:animate-girar ${className}`}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="15.25" strokeWidth="7.5" />
      <circle cx="20" cy="20" r="3.5" fill="currentColor" stroke="none" />
      <path d="M20 10v5M20 25v5M10 20h5M25 20h5" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
