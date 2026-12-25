import { AbsoluteFill } from "remotion";
import type { Vista } from "../camara.ts";
import { Carro } from "../carro/Carro.tsx";
import { Escenario } from "../Escenario.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import type { Sombra } from "../luces.ts";
import { Titulo } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";

export const VISTA_CARRO: Vista = {
  objetivo: [2.2, 5, 0],
  azimut: 33,
  elevacion: 30,
  distancia: 90,
  zoom: 1,
  dx: 40,
  dy: -120,
};
export const SOMBRA_CARRO: Sombra = { centro: [1, 4, 0], radio: 22 };

const ESCALA_BASE = 4.6;
/** La base de siempre, al tamaño del carro. */
const BaseCarro: React.FC = () => (
  <group scale={ESCALA_BASE}>
    <Piso arriba={0} />
    <Base
      centro={[1.9 / ESCALA_BASE, 0]}
      medida={[33.8 / ESCALA_BASE, 18.2 / ESCALA_BASE]}
      arriba={0}
    />
  </group>
);

/** Muestra de "Motor: da la fuerza" (segundos 5 a 9). */
export const MuestraPartes: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
    <Escenario>
      <Toma vista={VISTA_CARRO} sombra={SOMBRA_CARRO}>
        <BaseCarro />
        <Carro
          encendidos={{ motor: 1 }}
          presencia={{ enfriamiento: 0.35 }}
          tapa={{ enfriamiento: 0, electrico: 0 }}
        />
      </Toma>
    </Escenario>
    <Titulo renglones={["Motor:", "da la fuerza"]} opacidad={1} />
  </AbsoluteFill>
);
