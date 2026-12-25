import type { ReactNode } from "react";
import { enPantalla, type Vista } from "../camara.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { Disco } from "../frenos/Disco.tsx";
import { Cuna, Poste, Rectificadora } from "../frenos/Exhibidores.tsx";
import { DISCO } from "../frenos/medidas.ts";
import {
  acomodo,
  avance,
  estadoRectificado,
  GROSOR,
  parteDeToma,
  RECTIFICADO,
  SELLOS,
  TOMAS,
  VEREDICTOS,
} from "../guion.ts";
import { FILA, JUNTOS } from "../lugares.ts";
import { Medida, Sello } from "../Rotulos.tsx";
import { Toma } from "../Toma.tsx";

const DISCOS = {
  liso: { grosor: GROSOR.bueno, surcos: 0 },
  surcos: { grosor: GROSOR.bueno, surcos: RECTIFICADO.surcos },
  delgado: { grosor: GROSOR.delgado, surcos: 0 },
} as const;

const VISTA_RECTIFICADO: Vista = {
  objetivo: [0, 0, 0.15],
  azimut: 46,
  elevacion: 25,
  distancia: 11,
  zoom: 0.97,
  dx: -20,
  dy: -110,
};

/** Mismo encuadre para los discos solos: así solo cambia el disco. */
const VISTA_DISCO: Vista = {
  objetivo: [0, 0, 0],
  azimut: 58,
  elevacion: 24,
  distancia: 11,
  zoom: 0.89,
  dx: 0,
  dy: -119,
};

const Mesa: React.FC<{
  centro?: [number, number];
  medida?: [number, number];
  children: ReactNode;
}> = ({ centro = [-0.2, 0], medida = [1.8, 2.1], children }) => (
  <>
    <Piso />
    <Base centro={centro} medida={medida} />
    {children}
  </>
);

/** Toma 5: la herramienta empareja las dos caras del disco y lo deja más delgado. */
export const TomaRectificado: React.FC<{ s: number }> = ({ s }) => {
  const { giro, buril, apertura, rectificado } = estadoRectificado(s);
  return (
    <Toma
      {...parteDeToma(s, TOMAS.rectificado, TOMAS.liso)}
      vista={VISTA_RECTIFICADO}
      sombra={{ centro: [0, -0.7, 0.6], radio: 3.2 }}
    >
      <Mesa>
        <Poste />
        <Disco
          giro={giro}
          grosor={RECTIFICADO.antes}
          surcos={RECTIFICADO.surcos}
          rectificado={rectificado}
        />
        <Rectificadora radio={buril} apertura={apertura} grosor={RECTIFICADO.despues} />
      </Mesa>
    </Toma>
  );
};

/** Disco parado en su cuna. */
const Parado: React.FC<{ x?: number; giro: number; grosor: number; surcos: number }> = ({
  x = 0,
  ...disco
}) => (
  <group position-x={x}>
    <Cuna para="disco" />
    <Disco {...disco} conMaza={false} />
  </group>
);

/** Toma 6, discos liso y con surcos. */
export const TomaLiso: React.FC<{ s: number }> = ({ s }) => (
  <Toma {...parteDeToma(s, TOMAS.liso, TOMAS.surcos)} vista={VISTA_DISCO}>
    <Mesa>
      <Parado giro={acomodo(s, TOMAS.liso.entra[0])} {...DISCOS.liso} />
    </Mesa>
  </Toma>
);

export const TomaSurcos: React.FC<{ s: number }> = ({ s }) => (
  <Toma {...parteDeToma(s, TOMAS.surcos, TOMAS.delgado)} vista={VISTA_DISCO}>
    <Mesa>
      <Parado giro={acomodo(s, TOMAS.surcos.entra[0])} {...DISCOS.surcos} />
    </Mesa>
  </Toma>
);

const VISTA_DELGADO: Vista = {
  objetivo: [0, 0, 0],
  azimut: 74,
  elevacion: 17,
  distancia: 11,
  zoom: 0.94,
  dx: 0,
  dy: -112,
};

/** Toma 6, disco muy delgado junto a uno de grosor normal, vistos de canto. */
export const TomaDelgado: React.FC<{ s: number }> = ({ s }) => (
  <Toma {...parteDeToma(s, TOMAS.delgado, TOMAS.final)} vista={VISTA_DELGADO}>
    <Mesa centro={[0, 0]} medida={[2.7, 1.6]}>
      <Parado x={JUNTOS[0]} giro={acomodo(s, TOMAS.delgado.entra[0])} {...DISCOS.liso} />
      <Parado x={JUNTOS[1]} giro={acomodo(s, TOMAS.delgado.entra[0])} {...DISCOS.delgado} />
    </Mesa>
  </Toma>
);

const VISTA_FINAL: Vista = {
  objetivo: [0, 0, 0],
  azimut: 60,
  elevacion: 24,
  distancia: 14,
  zoom: 1,
  dx: 0,
  dy: -100,
};
const FINALES = [
  { x: FILA[0], disco: DISCOS.liso, tipo: "bien" },
  { x: FILA[1], disco: DISCOS.surcos, tipo: "cuidado" },
  { x: FILA[2], disco: DISCOS.delgado, tipo: "peligro" },
] as const;

/** Toma 7: los tres discos juntos. */
export const TomaFinal: React.FC<{ s: number }> = ({ s }) => (
  <Toma
    {...parteDeToma(s, TOMAS.final)}
    vista={VISTA_FINAL}
    sombra={{ centro: [0, -0.7, 0], radio: 4 }}
  >
    <Mesa centro={[0, 0]} medida={[4.9, 2.1]}>
      {FINALES.map(({ x, disco }) => (
        <Parado key={x} x={x} giro={acomodo(s, TOMAS.final.entra[0])} {...disco} />
      ))}
    </Mesa>
  </Toma>
);

export const MarcasDiscos: React.FC<{ s: number }> = ({ s }) => {
  const medidas = Math.min(
    avance(s, [VEREDICTOS.delgado - 0.3, VEREDICTOS.delgado]),
    1 - avance(s, TOMAS.final.sale)
  );
  const orilla = (x: number) => enPantalla(VISTA_DELGADO, [x, DISCO.radio + 0.13, 0]);
  return (
    <>
      {JUNTOS.map((x, i) => {
        const medio = (i === 0 ? GROSOR.bueno : GROSOR.delgado) / 2;
        return <Medida key={x} opacidad={medidas} de={orilla(x - medio)} a={orilla(x + medio)} />;
      })}
      {FINALES.map(({ x, tipo }, i) => (
        <Sello
          key={tipo}
          tipo={tipo}
          centro={enPantalla(VISTA_FINAL, [x, DISCO.radio + 0.42, 0])}
          aparece={avance(s, [SELLOS[i], SELLOS[i] + 0.35])}
        />
      ))}
    </>
  );
};
