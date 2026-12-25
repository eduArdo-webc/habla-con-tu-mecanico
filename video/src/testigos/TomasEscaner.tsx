import { useMemo } from "react";
import { MathUtils } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Vista } from "../camara.ts";
import { Base, Piso } from "../frenos/Base.tsx";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { ROTULO } from "../fuentes.ts";
import { avance } from "../guion.ts";
import { Caja } from "../objetos/Caja.tsx";
import { parada } from "../objetos/formas.ts";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { Tablero } from "../objetos/Tablero.tsx";
import { entre } from "../objetos/tiempo.ts";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import { CODIGO, ESCENAS } from "./guion.ts";
import * as g from "./piezas.ts";

const grados = MathUtils.degToRad;
const { ancho: ANCHO_E, alto: ALTO_E, fondo: FONDO_E } = g.ESCANER;

/** Escáner parado: su pantalla se prende y enseña el código. Mira hacia +Z y se apoya en Y = 0. */
const Escaner: React.FC<{ codigo: number }> = ({ codigo }) => {
  const boton = useMemo(
    () =>
      parada([
        [0, 0],
        [0, 0.15],
        [0.09, 0.15, 0.04],
        [0.09, 0],
      ]).rotateX(Math.PI / 2),
    []
  );
  return (
    <group position-y={ALTO_E / 2}>
      <Placa
        medida={[ANCHO_E, ALTO_E]}
        radio={0.3}
        grueso={FONDO_E}
        position-z={-FONDO_E}
        color={COLOR.principal}
      />
      <Placa
        medida={[ANCHO_E - 0.24, 1.08]}
        radio={0.14}
        grueso={0.05}
        position={[0, 0.44, -0.01]}
        color={COLOR.tinta}
      />
      <Fundido cuanto={codigo}>
        <Placa
          medida={[ANCHO_E - 0.36, 0.96]}
          radio={0.1}
          position={[0, 0.44, 0.044]}
          color={COLOR.cal}
        />
        <Palabra
          texto={CODIGO}
          letra={ROTULO}
          alto={0.46}
          color={COLOR.principalFuerte}
          position={[0, 0.285, 0.05]}
        />
      </Fundido>
      {[-0.48, 0, 0.48].map((x) => (
        <Pieza
          key={x}
          geometry={boton}
          color={x === 0 ? COLOR.cal : COLOR.corte}
          position={[x, -0.52, -0.01]}
        />
      ))}
      <Placa medida={[0.9, 0.12]} radio={0.06} color={COLOR.corte} position={[0, -0.9, 0.004]} />
    </group>
  );
};

// ---- El escáner se conecta debajo del tablero ----

const VISTA_ESCANER: Vista = {
  objetivo: [0, 2.3, 0],
  azimut: 72,
  elevacion: 11,
  distancia: 30,
  zoom: 1.78,
  dx: 0,
  dy: -125,
};

const ESCALA_TABLERO = 0.56;
const ESCALA_ESCANER = 0.84;
const CONECTOR = [-1.02, 1.95, 0.5] as const; // boca del conector, debajo del tablero
const LUGAR_ESCANER = [0.78, 0, 1.15] as const;
const LADEO = grados(-14); // el escáner se recarga un poco hacia atrás

/** Lugar del enchufe: sube derecho hasta entrar en el conector. */
export const alturaEnchufe = (s: number) => entre(1.1, CONECTOR[1] + 0.32, avance(s, [37, 38.3]));

export const TomaEscaner: Escena["Piezas"] = ({ s }) => {
  const p = useMemo(
    () => ({
      poste: new RoundedBoxGeometry(1.1, 2.3, 0.6, 5, 0.08),
      panel: new RoundedBoxGeometry(3.5, 0.5, 1.05, 5, 0.14),
      conector: g.geometriaConector(),
      fondo: new RoundedBoxGeometry(1.0, 0.06, 0.4, 3, 0.02),
      enchufe: unir(...g.partesEnchufe()),
    }),
    []
  );
  const y = alturaEnchufe(s);
  const cable = useMemo(() => {
    const alto = (ALTO_E - 0.04) * ESCALA_ESCANER;
    return g.geometriaCable(
      [
        LUGAR_ESCANER[0],
        LUGAR_ESCANER[1] + alto * Math.cos(LADEO),
        LUGAR_ESCANER[2] + alto * Math.sin(LADEO) - 0.17,
      ],
      [CONECTOR[0], y - 0.84, CONECTOR[2]]
    );
  }, [y]);
  const k = avance(s, [ESCENAS.escaner, ESCENAS.escaner + 6]);
  return (
    <Toma
      vista={{ ...VISTA_ESCANER, zoom: VISTA_ESCANER.zoom * (1 + 0.03 * k) }}
      sombra={{ centro: [0, 2, 0], radio: 4.4 }}
    >
      <Piso arriba={0} />
      <Base centro={[0, 0.25]} medida={[3.9, 3]} arriba={0} />
      <Pieza geometry={p.poste} color={COLOR.bordeFuerte} position={[0, 1.14, -0.5]} />
      <Pieza geometry={p.panel} color={COLOR.bordeFuerte} position={[0, 2.42, 0.05]} />
      <group position={[0, 3.72, 0.1]} rotation-x={grados(-9)} scale={ESCALA_TABLERO}>
        <Tablero prendidos={{ motor: 1 }} revoluciones={0} velocidad={0} />
      </group>
      <group position={CONECTOR}>
        <Pieza geometry={p.conector} color={COLOR.cal} />
        <Pieza geometry={p.fondo} color={COLOR.tinta} position-y={0.46} />
      </group>
      <group position={[CONECTOR[0], y, CONECTOR[2]]}>
        <Pieza geometry={p.enchufe} color={COLOR.principal} />
      </group>
      <Pieza geometry={cable} color={COLOR.tinta} />
      <group position={LUGAR_ESCANER} rotation-x={LADEO} scale={ESCALA_ESCANER}>
        <Escaner codigo={avance(s, [38.6, 39.2])} />
      </group>
    </Toma>
  );
};

// ---- Final: el escáner va delante de la pieza nueva ----

const VISTA_FINAL: Vista = {
  objetivo: [0, 1.35, 0],
  azimut: 68,
  elevacion: 20,
  distancia: 26,
  zoom: 1.86,
  dx: 0,
  dy: -112,
};

export const TomaFinal: Escena["Piezas"] = ({ s }) => {
  const p = useMemo(
    () => ({ bobina: unir(...g.partesBobina()), funda: unir(...g.partesFunda()) }),
    []
  );
  const k = avance(s, [46.7, 51.5]);
  const llega = avance(s, [48.6, 49.9]);
  return (
    <Toma
      vista={{ ...VISTA_FINAL, azimut: 66 + 4 * k, zoom: VISTA_FINAL.zoom * (1 + 0.03 * k) }}
      sombra={{ centro: [0, 1, 0], radio: 3.9 }}
    >
      <Piso arriba={0} />
      <Base centro={[0, 0]} medida={[4, 3.1]} arriba={0} />
      <group position={[-0.68, 0, 0.72]} rotation-x={LADEO}>
        <Escaner codigo={1} />
      </group>
      <Fundido cuanto={avance(s, [48.5, 49.1])}>
        <group position={[1.02, 0, entre(-1.5, -0.6, llega)]}>
          <Caja
            medida={[1.5, 1.3, 1.1]}
            color={COLOR.cal}
            franja={{ alto: 0.24, color: COLOR.liquido }}
            solapas={{
              frente: { largo: 0.42, abre: 128 },
              atras: { largo: 0.42, abre: 30 },
              izquierda: { largo: 0.42, abre: 112 },
              derecha: { largo: 0.42, abre: 118 },
            }}
          />
          <group position-y={0.55} rotation-y={grados(-24)}>
            <Pieza geometry={p.funda} color={COLOR.tinta} aspereza={0.8} />
            <Pieza geometry={p.bobina} color={COLOR.corte} />
          </group>
        </group>
      </Fundido>
    </Toma>
  );
};
