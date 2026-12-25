import { AbsoluteFill } from "remotion";
import type { ReactNode } from "react";
import type { Vista } from "../camara.ts";
import { Carro } from "../carro/Carro.tsx";
import { Motor } from "../carro/Motor.tsx";
import { Pintado } from "../carro/Pintura.tsx";
import * as t from "../carro/trozos.ts";
import { Escenario } from "../Escenario.tsx";
import { Piso } from "../frenos/Base.tsx";
import { BASE } from "../frenos/medidas.ts";
import type { Sombra } from "../luces.ts";
import { COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";
import { SOMBRA_CARRO, VISTA_CARRO } from "./MuestraPartes.tsx";

const CERCA: Vista = {
  objetivo: [0, 1.2, -1.2],
  azimut: 72,
  elevacion: 20,
  distancia: 34,
  zoom: 1.25,
  dx: 0,
  dy: 0,
};
const SOMBRA_MOTOR: Sombra = { centro: [0, 0.5, -1], radio: 8 };

const motorSolo = (
  <group>
    <Motor />
    <Pintado trozos={t.cajaVelocidades()} />
    <Pintado trozos={t.alternador()} />
    <Pintado trozos={t.arranque()} />
  </group>
);

const SUELO_MOTOR = -2.6;

/** Vistas para revisar las piezas compartidas desde varios ángulos. */
export const VISTAS_PIEZAS: { vista: Vista; sombra: Sombra; suelo: number; que: ReactNode }[] = [
  // Carro pintado
  {
    vista: { ...VISTA_CARRO, dy: 0 },
    sombra: SOMBRA_CARRO,
    suelo: 0,
    que: <Carro pintura={1} />,
  },
  // Cofre: batería, alternador, arranque, cables y luces
  {
    vista: {
      ...VISTA_CARRO,
      objetivo: [13.2, 5.5, 0],
      azimut: 44,
      elevacion: 42,
      zoom: 2.35,
      dy: 0,
    },
    sombra: SOMBRA_CARRO,
    suelo: 0,
    que: <Carro encendidos={{ electrico: 1 }} />,
  },
  // De lado: la caja mueve las llantas de adelante
  {
    vista: { ...VISTA_CARRO, azimut: 78, elevacion: 12, zoom: 0.93, dx: 0, dy: 0 },
    sombra: SOMBRA_CARRO,
    suelo: 0,
    que: <Carro encendidos={{ caja: 1, suspension: 1 }} />,
  },
  // Motor por el lado de la banda, por el frente y por atrás
  { vista: CERCA, sombra: SOMBRA_MOTOR, suelo: SUELO_MOTOR, que: motorSolo },
  {
    vista: { ...CERCA, azimut: 8, elevacion: 24 },
    sombra: SOMBRA_MOTOR,
    suelo: SUELO_MOTOR,
    que: motorSolo,
  },
  {
    vista: { ...CERCA, azimut: 148, elevacion: 28 },
    sombra: SOMBRA_MOTOR,
    suelo: SUELO_MOTOR,
    que: motorSolo,
  },
];

export const PiezasCarro: React.FC<{ numero: number }> = ({ numero }) => {
  const { vista, sombra, suelo, que } = VISTAS_PIEZAS[numero];
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      <Escenario>
        <Toma vista={vista} sombra={sombra}>
          <Piso arriba={BASE.alto + suelo} />
          {que}
        </Toma>
      </Escenario>
    </AbsoluteFill>
  );
};
