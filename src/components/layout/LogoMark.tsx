/** Un carro de frente en un globo cuya punta es una línea que señala. Mismo dibujo que src/app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none">
      <path
        className="stroke-principal-fuerte"
        strokeWidth="3.5"
        strokeLinecap="round"
        d="M10 55 22 41"
      />
      <circle
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="3.5"
        cx="9"
        cy="56"
        r="5"
      />
      <rect className="fill-principal" x="10" y="3" width="52" height="42" rx="11" />
      <path
        className="fill-superficie"
        d="m24.5 21 2.7-7a4 4 0 0 1 3.7-2.5h10.2a4 4 0 0 1 3.7 2.5l2.7 7a5 5 0 0 1 3.5 4.8V33a2 2 0 0 1-2 2v1.5a2 2 0 0 1-2 2h-2.5a2 2 0 0 1-2-2V35h-13v1.5a2 2 0 0 1-2 2H25a2 2 0 0 1-2-2V35a2 2 0 0 1-2-2v-7.2a5 5 0 0 1 3.5-4.8Z"
      />
      <path className="fill-principal" d="M31 15h10l2.2 5.8H28.8Z" />
      <circle className="fill-principal" cx="27" cy="27.5" r="2.6" />
      <circle className="fill-principal" cx="45" cy="27.5" r="2.6" />
    </svg>
  );
}
