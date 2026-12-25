import { useMemo } from "react";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import { Fundido } from "../Toma.tsx";
import { Calcomania, Halo } from "./Calcomania.tsx";
import { ACEITE, DIRECCIONAL, FRENO, LUCES_ALTAS, MOTOR, TEMPERATURA } from "./dibujos.ts";
import {
  anguloReloj,
  geometriaAro,
  geometriaCaja,
  geometriaCaratula,
  geometriaFondoReloj,
  geometriaPivote,
  geometriaVentana,
  geometriaVisera,
  partesAguja,
  partesEscala,
  TABLERO,
} from "./tablero.ts";
import type { Trazo } from "./trazos.ts";

/** Colores de foco: los del semáforo de la paleta, más claros porque dan luz. */
const FOCO = {
  rojo: "#FF3D33",
  amarillo: "#FFC21A",
  verde: "#3DDC7A",
  azul: "#5B9BFF",
} as const;

/** Lo que cada foco alcanza a iluminar a su alrededor: más oscuro, para que el dibujo resalte. */
const BRILLO = {
  rojo: "#B3161A",
  amarillo: "#7A5600",
  verde: "#12602F",
  azul: "#1E4AA8",
} as const;

const RESPLANDOR = 0.95; // radio del brillo alrededor de un testigo prendido
const APAGADO = "#5F4FA0"; // mezcla de "principalFuerte" con "corte": se alcanza a ver el dibujo

export type NombreTestigo =
  "temperatura" | "aceite" | "motor" | "freno" | "izquierda" | "derecha" | "luces";

type Testigo = {
  dibujo: readonly Trazo[];
  foco: keyof typeof FOCO;
  lugar: readonly [x: number, y: number];
  medida: number;
  volteado?: boolean;
};

const { reloj, testigo } = TABLERO;
const enFila = (i: number) => [(i - 1.5) * testigo.paso, testigo.y] as const;

/** Los cuatro de la lección van en fila; los que solo avisan, entre los relojes. */
export const TESTIGOS: Record<NombreTestigo, Testigo> = {
  aceite: { dibujo: ACEITE, foco: "rojo", lugar: enFila(0), medida: 0.9 },
  temperatura: { dibujo: TEMPERATURA, foco: "rojo", lugar: enFila(1), medida: 0.9 },
  motor: { dibujo: MOTOR, foco: "amarillo", lugar: enFila(2), medida: 0.9 },
  freno: { dibujo: FRENO, foco: "rojo", lugar: enFila(3), medida: 0.88 },
  izquierda: {
    dibujo: DIRECCIONAL,
    foco: "verde",
    lugar: [-0.24, 1.42],
    medida: 0.37,
    volteado: true,
  },
  derecha: { dibujo: DIRECCIONAL, foco: "verde", lugar: [0.24, 1.42], medida: 0.37 },
  luces: { dibujo: LUCES_ALTAS, foco: "azul", lugar: [0, 0.02], medida: 0.48 },
};

type Props = {
  /** Qué tan prendido está cada testigo, de 0 a 1. Los que no se nombran están apagados. */
  prendidos?: Partial<Record<NombreTestigo, number>>;
  /** Lugar de cada aguja en su escala, de 0 a 1. */
  revoluciones?: number;
  velocidad?: number;
};

const Reloj: React.FC<{ x: number; largas: number; aguja: number }> = ({ x, largas, aguja }) => {
  const g = useMemo(
    () => ({
      aro: geometriaAro(),
      fondo: geometriaFondoReloj(),
      escala: unir(...partesEscala(largas)),
      aguja: unir(...partesAguja()),
      pivote: geometriaPivote(),
    }),
    [largas]
  );
  return (
    <group position={[x, reloj.y, 0]}>
      <Pieza geometry={g.aro} color={COLOR.cal} aspereza={0.5} />
      <Pieza geometry={g.fondo} color={COLOR.tinta} />
      <Pieza geometry={g.escala} color={COLOR.blanco} />
      <Pieza geometry={g.aguja} color={COLOR.corte} rotation-z={anguloReloj(aguja)} />
      <Pieza geometry={g.pivote} color={COLOR.cal} />
    </group>
  );
};

/** Tablero de instrumentos con sus relojes y sus testigos. */
export const Tablero: React.FC<Props> = ({
  prendidos = {},
  revoluciones = 0.12,
  velocidad = 0.2,
}) => {
  const g = useMemo(
    () => ({
      caja: geometriaCaja(),
      caratula: geometriaCaratula(),
      visera: geometriaVisera(),
      ventana: geometriaVentana(),
    }),
    []
  );
  return (
    <>
      <Pieza geometry={g.caja} color={COLOR.principal} />
      <Pieza geometry={g.visera} color={COLOR.principal} />
      <Pieza geometry={g.caratula} color={COLOR.principalFuerte} />
      <Reloj x={-reloj.x} largas={9} aguja={revoluciones} />
      <Reloj x={reloj.x} largas={11} aguja={velocidad} />
      {Object.entries(TESTIGOS).map(([nombre, { dibujo, foco, lugar, medida, volteado }]) => {
        const enFilaDeAbajo = lugar[1] === testigo.y;
        const prendido = prendidos[nombre as NombreTestigo] ?? 0;
        return (
          <group key={nombre} position={[lugar[0], lugar[1], 0]}>
            {enFilaDeAbajo ? <Pieza geometry={g.ventana} color={COLOR.tinta} /> : null}
            <group rotation-z={volteado ? Math.PI : 0}>
              <Calcomania dibujo={dibujo} color={APAGADO} position-z={0.034} scale={medida} />
              <Fundido cuanto={prendido}>
                <Halo color={BRILLO[foco]} position-z={0.036} scale={medida * RESPLANDOR} />
                <Calcomania
                  dibujo={dibujo}
                  color={FOCO[foco]}
                  luz
                  position-z={0.04}
                  scale={medida}
                />
              </Fundido>
            </group>
          </group>
        );
      })}
    </>
  );
};
