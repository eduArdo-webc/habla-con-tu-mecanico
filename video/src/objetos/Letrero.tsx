import { enPantalla, type Vista } from "../camara.ts";
import { TEXTO } from "../fuentes.ts";

type Props = {
  texto: string;
  vista: Vista;
  /** Lleva un punto [derecha, arriba] de la cara donde va escrito a su lugar en la escena. */
  cara: (derecha: number, arriba: number) => readonly [number, number, number];
  /** Tamaño de la letra, en unidades de la escena. */
  alto: number;
  color: string;
  opacidad?: number;
  ancla?: "start" | "middle" | "end";
};

const CUERPO = 100;

/** Palabra escrita sobre una cara plana de una pieza: se inclina junto con ella. Va dentro del svg de encima. */
export const Letrero: React.FC<Props> = ({
  texto,
  vista,
  cara,
  alto,
  color,
  opacidad = 1,
  ancla = "middle",
}) => {
  const [ox, oy] = enPantalla(vista, cara(0, 0));
  const [dx, dy] = enPantalla(vista, cara(alto, 0));
  const [ax, ay] = enPantalla(vista, cara(0, alto));
  const matriz = [dx - ox, dy - oy, ox - ax, oy - ay].map((v) => v / CUERPO);
  return (
    <text
      transform={`matrix(${[...matriz, ox, oy].join(" ")})`}
      textAnchor={ancla}
      fontFamily={TEXTO}
      fontWeight={700}
      fontSize={CUERPO}
      fill={color}
      opacity={opacidad}
    >
      {texto}
    </text>
  );
};
