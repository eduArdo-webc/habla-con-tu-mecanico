/** Un carro de frente dentro de un globo de diálogo. Mismo dibujo que src/app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        className="fill-acento"
        d="M14 4h36a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H30L17 61V50h-3A10 10 0 0 1 4 40V14A10 10 0 0 1 14 4Z"
      />
      <path
        className="fill-principal-fuerte"
        d="m18 24 3.6-9.4A4 4 0 0 1 25.3 12h13.400a4 4 0 0 1 3.7 2.600L46 24a5 5 0 0 1 4 5v9a2 2 0 0 1-2 2v2a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-2H23v2a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-2a2 2 0 0 1-2-2v-9a5 5 0 0 1 4-5Z"
      />
      <path className="fill-acento" d="M25.5 16h13l3 8h-19Z" />
      <circle className="fill-superficie" cx="21" cy="31.5" r="3" />
      <circle className="fill-superficie" cx="43" cy="31.5" r="3" />
      <path className="fill-superficie" d="M28 30h8v3h-8z" />
    </svg>
  );
}
