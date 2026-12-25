import { Pintado } from "../carro/Pintura.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import type { Sombra } from "../luces.ts";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { ACEITE, CARRO, PALOMITA } from "../objetos/dibujos.ts";
import { Barra } from "../objetos/Hoja.tsx";
import type { Trazo } from "../objetos/trazos.ts";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";
import { estadoManual, PALOMITAS } from "./guion.ts";
import { HOJA, LOMO, mitadDerecha, mitadIzquierda, PIVOTE } from "./piezas.ts";

// Dibujos propios de lo que se cambia, para que la tabla no lleve letras chiquitas
const FILTRO: Trazo[] = [
  { d: "M26 14H74V68Q74 86 50 86Q26 86 26 68Z", grueso: 9 },
  { d: "M26 34H74M42 48V70M58 48V70", grueso: 8 },
];
const PANEL: Trazo[] = [
  { d: "M8 24H92V76H8Z", grueso: 9 },
  { d: "M20 63L32 37L44 63L56 37L68 63L80 37", grueso: 7 },
];
const AIRE: Trazo[] = [
  { d: "M8 36H58a13 13 0 1 0 -13 -13M8 54H78a14 14 0 1 1 -14 14M8 72H40", grueso: 9 },
];
const BUJIA: Trazo[] = [
  { d: "M42 6H58V28H42ZM34 30H66V48H34ZM41 50H59V78H41Z" },
  { d: "M50 78V86M41 95H66V84", grueso: 6 },
];
const RENGLONES = [ACEITE, FILTRO, PANEL, AIRE, BUJIA];

const COLUMNAS = [1.35, 1.95, 2.55];
const renglon = (i: number) => -1.3 + i * 0.86;
const ENCIMA = 0.012;

/** Dibujo acostado sobre la hoja. */
const Dibujo: React.FC<{ dibujo: Trazo[]; en: [number, number]; mide: number; color: string }> = ({
  dibujo,
  en: [x, z],
  mide,
  color,
}) => (
  <group position={[x, 0, z]} rotation-x={-Math.PI / 2}>
    <Calcomania dibujo={dibujo} color={color} scale={mide} />
  </group>
);

/** Tabla de servicio: cada renglón es una pieza y cada columna una visita al taller. */
const Tabla: React.FC<{ palomitas: number[] }> = ({ palomitas }) => (
  <group position-y={LOMO.derecha + ENCIMA}>
    <Barra en={[0.2, -2.1]} largo={2.65} alto={0.5} color={COLOR.principal} radio={0.09} />
    <group position-y={0.004}>
      {COLUMNAS.map((x) => (
        <Barra key={x} en={[x - 0.18, -2.1]} largo={0.36} alto={0.12} color={COLOR.corte} />
      ))}
    </group>
    {RENGLONES.map((dibujo, i) => (
      <group key={i}>
        {i % 2 ? null : (
          <Barra en={[0.2, renglon(i)]} largo={2.65} alto={0.8} color={COLOR.fondo} radio={0.06} />
        )}
        <group position-y={0.004}>
          <Dibujo dibujo={dibujo} en={[0.62, renglon(i)]} mide={0.64} color={COLOR.principal} />
          {COLUMNAS.map((x) => (
            <Barra
              key={x}
              en={[x - 0.25, renglon(i)]}
              largo={0.5}
              alto={0.54}
              color={COLOR.blanco}
              radio={0.08}
            />
          ))}
        </group>
      </group>
    ))}
    <group position-y={0.01}>
      {PALOMITAS.map(([fila, columna], i) =>
        palomitas[i] > 0.02 ? (
          <Dibujo
            key={i}
            dibujo={PALOMITA}
            en={[COLUMNAS[columna], renglon(fila)]}
            mide={0.56 * palomitas[i]}
            color={COLOR.liquido}
          />
        ) : null
      )}
    </group>
  </group>
);

const TEXTO = [2.1, 1.85, 2.1, 1.3];

/** Toma 7: el manual se abre en su tabla de servicio y se va marcando lo que toca. */
export const TomaManual: React.FC<{ s: number }> = ({ s }) => {
  const { abre, palomitas, vista } = estadoManual(s);
  return (
    <Toma vista={vista} sombra={SOMBRA}>
      <Piso arriba={0} />
      <Base centro={[0, 0]} medida={[7.1, 6.3]} arriba={0} />
      <Pintado trozos={mitadDerecha()} />
      <Tabla palomitas={palomitas} />
      {/* La mitad izquierda gira sobre el lomo: cerrada, es la portada del manual */}
      <group position-y={PIVOTE} rotation-z={-Math.PI * (1 - abre)}>
        <group position-y={-PIVOTE}>
          <Pintado trozos={mitadIzquierda()} />
          <group position-y={LOMO.izquierda + ENCIMA}>
            <Dibujo dibujo={CARRO} en={[-1.55, -1]} mide={1.9} color={COLOR.corte} />
            {TEXTO.map((largo, i) => (
              <Barra
                key={i}
                en={[-2.6, 0.6 + i * 0.44]}
                largo={largo}
                alto={0.17}
                color={COLOR.apagado}
              />
            ))}
          </group>
          <group position={[-HOJA.ancho / 2 - 0.06, -ENCIMA, 0]} rotation-z={Math.PI}>
            <Dibujo dibujo={CARRO} en={[0, 0]} mide={2} color={COLOR.cal} />
          </group>
        </group>
      </group>
    </Toma>
  );
};
const SOMBRA: Sombra = { centro: [0, 0.5, 0], radio: 5 };
