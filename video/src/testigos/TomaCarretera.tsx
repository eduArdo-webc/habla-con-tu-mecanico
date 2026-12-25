import { useMemo } from "react";
import { MathUtils } from "three";
import type { Vista } from "../camara.ts";
import { Carro } from "../carro/Carro.tsx";
import { RUEDA } from "../carro/medidas.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { avance } from "../guion.ts";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";

const ESCALA = 0.1; // 1 unidad de esta escena = 1 metro
const grados = MathUtils.degToRad;

/** El camino corre a lo largo de X; el carro avanza hacia +X y su derecha queda hacia +Z. */
export const CAMINO = { largo: 10.4, carril: 2.7, acotamiento: 2.3 } as const;
const CARRIL = -CAMINO.carril / 2;
const ORILLA = CAMINO.acotamiento / 2 + 0.05;

const FRENAR = [20.25, 22.55] as const;

const EJES = [RUEDA.adelante * ESCALA, RUEDA.atras * ESCALA] as const;
/** Trazo que siguen las llantas: del carril al acotamiento. */
const trazo = (x: number) => MathUtils.lerp(CARRIL, ORILLA, MathUtils.smootherstep(x, -3.2, 2.2));

/** Lugar del carro: avanza, se mueve al acotamiento de la derecha y se detiene ahí. */
export const carroEnCamino = (s: number) => {
  const u = Math.min(Math.max((s - FRENAR[0]) / (FRENAR[1] - FRENAR[0]), 0), 1);
  const x = -3.3 + 5.1 * (1 - (1 - u) ** 2); // frena parejo hasta quedar quieto
  // Sus dos ejes van sobre el trazo; así dobla como un carro de verdad
  const [delante, detras] = EJES.map((eje) => trazo(x + eje));
  const giro = -Math.atan((delante - detras) / (EJES[0] - EJES[1]));
  const z = (delante * -EJES[1] + detras * EJES[0]) / (EJES[0] - EJES[1]);
  // Las llantas dan las vueltas que tocan para lo que avanza
  return { x, z, giro, vueltas: x / (RUEDA.altura * ESCALA) };
};

const VISTA: Vista = {
  objetivo: [0, 0.2, 0],
  azimut: 74,
  elevacion: 34,
  distancia: 40,
  zoom: 1.53,
  dx: -16,
  dy: -128,
};
const RUMBO = grados(126); // el carro se aleja de la cámara: su derecha es la derecha de la imagen

export const TomaCarretera: Escena["Piezas"] = ({ s }) => {
  const { x, z, giro, vueltas } = carroEnCamino(s);
  const rayas = useMemo(() => [-4.1, -2.05, 0, 2.05, 4.1], []);
  const { largo, carril, acotamiento } = CAMINO;
  const ancho = carril + acotamiento + 1.1;
  const centro = (acotamiento - carril - 1.1) / 2;
  return (
    <Toma
      vista={{ ...VISTA, zoom: VISTA.zoom * (1 + 0.04 * avance(s, [19.7, 23.5])) }}
      sombra={{ centro: [0, 0, 0], radio: 6.2 }}
    >
      <Piso arriba={0} />
      <group rotation-y={RUMBO}>
        <Base centro={[0, centro]} medida={[largo + 0.3, ancho + 0.3]} arriba={0} />
        <group rotation-x={-Math.PI / 2}>
          <Placa
            medida={[largo, ancho]}
            position={[0, -centro, 0.004]}
            color="#4A3B5C"
            radio={0.05}
          />
          {rayas.map((en) => (
            <Placa
              key={en}
              medida={[1.05, 0.14]}
              radio={0.05}
              position={[en, carril, 0.01]}
              color={COLOR.cal}
            />
          ))}
          <Placa medida={[largo, 0.14]} radio={0.02} position={[0, 0, 0.01]} color={COLOR.cal} />
        </group>
        <group position={[x, 0.01, z]} rotation-y={giro} scale={ESCALA}>
          <Carro pintura={1} marcha={{ adelante: vueltas, atras: vueltas }} />
        </group>
      </group>
    </Toma>
  );
};
