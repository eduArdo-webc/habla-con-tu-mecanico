import { useMemo } from "react";
import { MathUtils } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mezclarVistas, type Vista } from "../camara.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { Pieza } from "../frenos/Pieza.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Tablero } from "../objetos/Tablero.tsx";
import { recorrer, type Parada } from "../objetos/tiempo.ts";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";
import { agujas, luces, parpadeo } from "./guion.ts";

const CUBIERTA = -2.42;
const INCLINACION = MathUtils.degToRad(-11); // el tablero se recarga hacia atrás, de cara a quien maneja

/** Todo el tablero. */
const COMPLETO: Vista = {
  objetivo: [0, 0, 0],
  azimut: 79,
  elevacion: 9,
  distancia: 24,
  zoom: 1.49,
  dx: 10,
  dy: -104,
};

const COPETE = 2.18; // altura de la orilla de arriba, medida sobre la carátula

/** Se acerca sin que la orilla de arriba suba del título. `x` es el centro de la imagen. */
const cerca = (x: number, zoom: number, azimut = 80): Vista => ({
  ...COMPLETO,
  objetivo: [x, COPETE * Math.cos(INCLINACION), COPETE * Math.sin(INCLINACION)],
  azimut,
  zoom,
  dx: 0,
  dy: 312,
});

const RECORRIDO: Parada<Vista>[] = [
  [5.4, 9.4, cerca(0.35, 1.82)],
  [9.6, 11.1, cerca(0, 2.28, 84)],
  [11.1, 13.6, cerca(0, 2.38, 87)],
  [13.65, 15, cerca(0.52, 1.98, 84)],
  [15, 17.6, cerca(0.52, 2.06, 82)],
  [17.65, 19, COMPLETO],
];

const EnSuCuna: React.FC<React.ComponentProps<typeof Tablero>> = (props) => {
  const cuna = useMemo(() => new RoundedBoxGeometry(3.6, 0.42, 1.5, 5, 0.08), []);
  return (
    <>
      <Piso arriba={CUBIERTA} />
      <Base centro={[0, 0.05]} medida={[4.7, 2.3]} arriba={CUBIERTA} />
      <Pieza geometry={cuna} color={COLOR.bordeFuerte} position={[0, CUBIERTA + 0.2, 0]} />
      <group rotation-x={INCLINACION}>
        <Tablero {...props} />
      </group>
    </>
  );
};

const SOMBRA = { centro: [0, -0.4, 0], radio: 4.2 } as const;

/** Segundos 0 a 20: todos prenden, uno se queda y luego se ve cada color. */
export const TomaTablero: Escena["Piezas"] = ({ s }) => (
  <Toma vista={recorrer(s, COMPLETO, RECORRIDO, mezclarVistas)} sombra={SOMBRA}>
    <EnSuCuna prendidos={luces(s)} {...agujas(s)} />
  </Toma>
);

/** Segundos 41 a 47: el Check Engine sube y baja de luz, despacio. */
export const TomaParpadeo: Escena["Piezas"] = ({ s }) => (
  <Toma
    vista={recorrer(s, COMPLETO, [[40.7, 48, cerca(0.32, 1.76)]], mezclarVistas)}
    sombra={SOMBRA}
  >
    <EnSuCuna prendidos={{ motor: parpadeo(s) }} revoluciones={0.29} velocidad={0.37} />
  </Toma>
);
