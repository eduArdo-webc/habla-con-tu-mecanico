import { ANCHO, COLOR } from "../tema.ts";

/** Tapa la parte de arriba con el color del fondo, para que el título se lea limpio. */
export const Velo: React.FC<{ opacidad: number }> = ({ opacidad }) => (
  <>
    <defs>
      <linearGradient id="velo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.65" stopColor={COLOR.fondo} />
        <stop offset="1" stopColor={COLOR.fondo} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width={ANCHO} height={400} fill="url(#velo)" opacity={opacidad} />
  </>
);
