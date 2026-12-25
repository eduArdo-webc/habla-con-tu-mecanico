import { enPantalla } from "../camara.ts";
import { BATERIA } from "../carro/chasis.ts";
import { LUGAR_MOTOR } from "../carro/medidas.ts";
import { POLEAS } from "../carro/motor.ts";
import { Etiqueta, visible } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { estadoCofre, ETIQUETAS } from "./guion.ts";

const RAYITAS = 5;

/** Pila con rayitas: cuánta carga le queda a la batería. */
const Nivel: React.FC<{ x: number; y: number; nivel: number; opacidad: number }> = ({
  x,
  y,
  nivel,
  opacidad,
}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacidad}>
    <rect x={258} y={34} width={24} height={44} rx={8} fill={COLOR.principal} />
    <rect
      width={262}
      height={112}
      rx={22}
      fill={COLOR.blanco}
      stroke={COLOR.principal}
      strokeWidth={9}
    />
    {Array.from({ length: RAYITAS }, (_, i) => (
      <rect
        key={i}
        x={24 + i * 44}
        y={24}
        width={34}
        height={64}
        rx={8}
        fill={COLOR.liquido}
        opacity={0.12 + 0.88 * Math.min(1, Math.max(0, nivel - i))}
      />
    ))}
  </g>
);

/** Nombres de las piezas en la toma del cofre. */
export const EtiquetasCofre: React.FC<{ s: number }> = ({ s }) => {
  const bateria = visible(s, ETIQUETAS.bateria);
  const alternador = visible(s, ETIQUETAS.alternador);
  if (bateria === 0) return null;
  const { vista, nivel } = estadoCofre(s);
  const { x, y, z } = BATERIA;
  const [ax, ay] = POLEAS.alternador.en;
  return (
    <>
      <Etiqueta
        texto="Batería"
        opacidad={bateria}
        x={734}
        y={330}
        ancho={282}
        salida={[800, 500]}
        llegadas={[enPantalla(vista, [(x[0] + x[1]) / 2, y[1] + 0.2, (z[0] + z[1]) / 2])]}
      />
      <Nivel x={738} y={438} nivel={nivel} opacidad={bateria} />
      <Etiqueta
        texto="Alternador"
        opacidad={alternador}
        x={64}
        y={600}
        ancho={370}
        salida={[300, 680]}
        llegadas={[
          enPantalla(vista, [
            LUGAR_MOTOR[0] + ax + 0.6,
            LUGAR_MOTOR[1] + ay + 0.45,
            LUGAR_MOTOR[2] + 1.9,
          ]),
        ]}
      />
    </>
  );
};
