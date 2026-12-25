import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { MathUtils } from "three";
import type { Vista } from "../camara.ts";
import { Escenario } from "../Escenario.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Pieza } from "../frenos/Pieza.tsx";
import { Letrero } from "../objetos/Letrero.tsx";
import { TABLERO } from "../objetos/tablero.ts";
import { Tablero } from "../objetos/Tablero.tsx";
import { Pastilla, Titulo } from "../Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";

const VISTA: Vista = {
  objetivo: [0, 0, 0],
  azimut: 79,
  elevacion: 9,
  distancia: 24,
  zoom: 1.49,
  dx: 10,
  dy: -104,
};

const CUBIERTA = -2.42;
const INCLINACION = MathUtils.degToRad(-11); // el tablero se recarga hacia atrás, de cara a quien maneja

/** Lleva un punto de la carátula a su lugar en la escena. */
const enCaratula =
  (x: number, y: number) =>
  (derecha: number, arriba: number): [number, number, number] => {
    const alto = y + arriba;
    return [x + derecha, alto * Math.cos(INCLINACION), alto * Math.sin(INCLINACION)];
  };

const { reloj } = TABLERO;

/** Muestra de los segundos 18 a 23: el testigo rojo de temperatura encendido. */
export const MuestraTestigos: React.FC = () => {
  const cuna = useMemo(() => new RoundedBoxGeometry(3.6, 0.42, 1.5, 5, 0.08), []);
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      <Escenario>
        <Toma vista={VISTA} sombra={{ centro: [0, -0.4, 0], radio: 4.2 }}>
          <Piso arriba={CUBIERTA} />
          <Base centro={[0, 0.05]} medida={[4.7, 2.3]} arriba={CUBIERTA} />
          <Pieza geometry={cuna} color={COLOR.bordeFuerte} position={[0, CUBIERTA + 0.2, 0]} />
          <group rotation-x={INCLINACION}>
            <Tablero prendidos={{ temperatura: 1 }} revoluciones={0.29} velocidad={0.37} />
          </group>
        </Toma>
      </Escenario>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
        {(
          [
            ["rpm", -reloj.x],
            ["km/h", reloj.x],
          ] as const
        ).map(([texto, x]) => (
          <Letrero
            key={texto}
            texto={texto}
            vista={VISTA}
            cara={enCaratula(x, reloj.y - 0.72)}
            alto={0.34}
            color={COLOR.corte}
          />
        ))}
      </svg>
      <Titulo renglones={["Rojo:"]} opacidad={1}>
        <Pastilla tipo="alto" texto="oríllate y apágalo" aparece={1} />
      </Titulo>
    </AbsoluteFill>
  );
};
