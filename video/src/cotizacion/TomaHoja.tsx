import { Fragment, useMemo, type ReactNode } from "react";
import { Color, MathUtils } from "three";
import type { Vista } from "../camara.ts";
import { Carro } from "../carro/Carro.tsx";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Disco } from "../frenos/Disco.tsx";
import { unir } from "../frenos/formas.ts";
import { BALATA, DISCO } from "../frenos/medidas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { avance } from "../guion.ts";
import { Amortiguador } from "../objetos/Amortiguador.tsx";
import { AMORTIGUADOR } from "../objetos/amortiguador.ts";
import { Calcomania } from "../objetos/Calcomania.tsx";
import {
  CALENDARIO,
  CARRO,
  LLAVE,
  PALOMITA,
  PIEZA,
  PORCENTAJE,
  SELLADO,
} from "../objetos/dibujos.ts";
import { geometriaHerramienta } from "../objetos/herramienta.ts";
import { Barra, BloqueHoja } from "../objetos/Hoja.tsx";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { entre } from "../objetos/tiempo.ts";
import type { Trazo } from "../objetos/trazos.ts";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import * as g from "./guion.ts";
import * as p from "./piezas.ts";

export const VISTA_HOJA: Vista = {
  objetivo: [0, 0, 0],
  azimut: 84,
  elevacion: 47,
  distancia: 44,
  zoom: 2.87,
  dx: -20,
  dy: -122,
};
export const HOJA = 4.6;
export const ACOSTADO = -Math.PI / 2;
export const LUGAR = "#C6BBEC"; // cuadro donde se apoya lo que lleva la hoja
const ALZA = 0.26; // el bloque activo queda más alto que los demás
const TINTA_PALIDA = "#A793B0"; // "bordeFuerte" aclarado: renglones de los bloques en espera
const { ALTO } = g;
const LARGO = ALTO.abierto + 4 * (ALTO.cerrado + ALTO.hueco);

/** Palabra acostada sobre el papel; su renglón pasa por `en`. */
export const Escrita: React.FC<{
  texto: string;
  en: readonly [x: number, z: number];
  alto?: number;
  ancla?: "izquierda" | "centro" | "derecha";
}> = ({ texto, en, alto = 0.42, ancla = "izquierda" }) => (
  <Palabra
    texto={texto}
    alto={alto}
    color={COLOR.principalFuerte}
    ancla={ancla}
    position={[en[0], 0.006, en[1]]}
    rotation-x={ACOSTADO}
  />
);

/** Dibujo acostado sobre el papel. */
export const Icono: React.FC<{
  dibujo: readonly Trazo[];
  en: readonly [x: number, z: number];
  medida: number;
  color?: string;
}> = ({ dibujo, en, medida, color = COLOR.principal }) => (
  <Calcomania
    dibujo={dibujo}
    color={color}
    rotation-x={ACOSTADO}
    position={[en[0], 0.004, en[1]]}
    scale={[medida, medida, 1]}
  />
);

// ---- Lo que lleva cada bloque abierto ----

const Encima: React.FC<{ cuanto: number; children: ReactNode }> = ({ cuanto, children }) =>
  cuanto >= 1 ? children : <Fundido cuanto={cuanto}>{children}</Fundido>;

/** Lo que mide el bloque en este momento, y qué tanto se ve ahí algo que termina en `fin`. */
type Abierto = { mide: number; ve: (fin: number) => number };

/** Cuadro lila donde se apoya lo que lleva el bloque. Se despliega junto con él. */
const Lugar: React.FC<
  Abierto & {
    x?: number;
    largo?: number;
    tramo: readonly [desde: number, hasta: number];
    radio?: number;
  }
> = ({ mide, ve, x = -2.02, largo = 4.04, tramo: [desde, hasta], radio = 0.2 }) => {
  const alto = Math.min(hasta, mide - 0.08) - desde;
  if (alto < 0.02) return null;
  return (
    <Encima cuanto={ve(Math.max(1, desde + 0.1))}>
      <Barra
        en={[x, desde + alto / 2]}
        largo={largo}
        alto={alto}
        radio={Math.min(radio, alto / 2)}
        color={LUGAR}
      />
    </Encima>
  );
};

const TuCarro: React.FC<Abierto> = (abierto) => (
  <>
    <Lugar {...abierto} tramo={[1.42, 3.42]} />
    <Encima cuanto={abierto.ve(3.42)}>
      <group position={[-0.17, 0, 2.7]} scale={0.076}>
        <Carro pintura={1} />
      </group>
    </Encima>
    <Encima cuanto={abierto.ve(1)}>
      <Icono dibujo={CALENDARIO} en={[-1.68, 0.66]} medida={0.7} />
      <Escrita texto="Fecha" en={[-1.16, 0.83]} alto={0.5} />
      <Barra en={[0.5, 0.66]} largo={1.5} alto={0.22} color={COLOR.corte} />
    </Encima>
  </>
);

const RENGLON = 1.2;
const CALIDADES = ["Original", "Equivalente", "Económica"] as const;
const COLUMNA = -0.04; // donde empiezan los renglones, a la derecha de las piezas
const CENTRO = -1.22; // columna de las piezas
const [ESCALA_DISCO, ESCALA_BALATA, ESCALA_AMORTIGUADOR] = [0.335, 1.06, 0.66];
const enRenglon = (i: number) => (i + 0.5) * RENGLON;

const PIEZAS = [
  <group
    key="disco"
    position={[CENTRO, (DISCO.grosor / 2) * ESCALA_DISCO, enRenglon(0) + 0.02]}
    rotation-z={Math.PI / 2}
    scale={ESCALA_DISCO}
  >
    <Disco giro={0.4} conMaza={false} />
  </group>,
  <group
    key="balata"
    position={[CENTRO, (BALATA.pasta + BALATA.placa) * ESCALA_BALATA, enRenglon(1) + 0.04]}
    scale={ESCALA_BALATA}
  >
    <group rotation-z={-Math.PI / 2} position-z={-1.175}>
      <Balata lado="exterior" distancia={0} />
    </group>
  </group>,
  <group
    key="amortiguador"
    position={[
      CENTRO - (AMORTIGUADOR.largo / 2) * ESCALA_AMORTIGUADOR,
      AMORTIGUADOR.radio * ESCALA_AMORTIGUADOR,
      enRenglon(2) + 0.1, // su grueso lo hace verse más arriba
    ]}
    scale={ESCALA_AMORTIGUADOR}
  >
    <Amortiguador />
  </group>,
];

/** Cada pieza sobre su propio renglón, con su calidad. */
const Piezas: React.FC<Abierto> = (abierto) =>
  CALIDADES.map((calidad, i) => (
    <Fragment key={calidad}>
      <Lugar
        {...abierto}
        x={CENTRO - 0.93}
        largo={1.86}
        tramo={[enRenglon(i) - 0.52, enRenglon(i) + 0.52]}
        radio={0.14}
      />
      <Encima cuanto={abierto.ve(enRenglon(i) + 0.55)}>
        {i ? (
          <Barra en={[-2.1, i * RENGLON]} largo={4.2} alto={0.035} color={COLOR.apagado} />
        ) : null}
        <Barra
          en={[COLUMNA, enRenglon(i) - 0.3]}
          largo={[1.1, 1.35, 1.8][i]}
          alto={0.15}
          color={COLOR.corte}
        />
        <Escrita texto={calidad} en={[COLUMNA, enRenglon(i) + 0.3]} alto={0.4} />
        {PIEZAS[i]}
      </Encima>
    </Fragment>
  ));

const ManoDeObra: React.FC<Abierto> = (abierto) => {
  const llave = useMemo(() => geometriaHerramienta(), []);
  return (
    <>
      <Lugar {...abierto} tramo={[0.22, 2.02]} />
      <Encima cuanto={abierto.ve(2.2)}>
        <group
          position={[-1.28, -0.16, 1.36]}
          rotation={[ACOSTADO, 0, MathUtils.degToRad(11)]}
          scale={2.35}
        >
          <Pieza geometry={llave} color={COLOR.principal} aspereza={0.5} />
        </group>
      </Encima>
      <Encima cuanto={abierto.ve(3.1)}>
        <Escrita texto="Mano de obra" en={[-2.02, 2.98]} alto={0.45} />
        <Barra en={[0.92, 2.83]} largo={1.1} alto={0.34} radio={0.1} color={COLOR.principal} />
      </Encima>
    </>
  );
};

const Impuesto: React.FC<Abierto> = (abierto) => (
  <>
    <Lugar {...abierto} tramo={[1.23, 2.21]} />
    {(["Subtotal", "IVA", "Total"] as const).map((texto, i) => (
      <Encima key={texto} cuanto={abierto.ve(1 + i * 1.08)}>
        <Escrita texto={texto} en={[-1.76, 0.84 + i * 1.08]} alto={0.54} />
        <Barra
          en={[[0.6, 1.02, 0.5][i], 0.66 + i * 1.08]}
          largo={[1.2, 0.78, 1.3][i]}
          alto={[0.24, 0.24, 0.4][i]}
          radio={0.1}
          encima
          color={i === 2 ? COLOR.principal : COLOR.liquido}
        />
        {i === 2 ? (
          <Barra en={[-2.02, 2.34]} largo={4.04} alto={0.05} color={COLOR.principal} />
        ) : null}
      </Encima>
    ))}
  </>
);

const Entrega: React.FC<Abierto> = (abierto) => {
  const [medalla, argollas] = useMemo(
    () => [unir(...p.partesMedalla()), unir(...p.partesArgollas())],
    []
  );
  return (
    <>
      <Lugar {...abierto} x={-2.08} largo={2} tramo={[0.2, 2.4]} />
      <Lugar {...abierto} x={0.08} largo={2} tramo={[0.2, 2.4]} />
      <Encima cuanto={abierto.ve(2.3)}>
        <group position={[-1.08, 0, 1.36]}>
          <Placa
            medida={[1.56, 1.5]}
            radio={0.14}
            grueso={0.16}
            rotation-x={ACOSTADO}
            color={COLOR.cal}
          />
          <Placa
            medida={[1.56, 0.44]}
            radio={0.12}
            grueso={0.03}
            rotation-x={ACOSTADO}
            position={[0, 0.16, -0.53]}
            color={COLOR.principal}
          />
          <Pieza geometry={argollas} color={COLOR.bordeFuerte} />
          <group position-y={0.162}>
            <Icono dibujo={PALOMITA} en={[0, 0.2]} medida={0.92} color={COLOR.liquido} />
          </group>
        </group>
        <group position={[1.08, 0, 1.34]}>
          <Pieza geometry={medalla} color={COLOR.liquido} />
          <group position-y={p.MEDALLA.alto + 0.002}>
            <Icono dibujo={SELLADO} en={[0, 0]} medida={1.26} color={COLOR.cal} />
          </group>
        </group>
      </Encima>
      <Encima cuanto={abierto.ve(3.2)}>
        <Escrita texto="Entrega" en={[-1.08, 3.1]} alto={0.46} ancla="centro" />
        <Escrita texto="Garantía" en={[1.08, 3.1]} alto={0.46} ancla="centro" />
      </Encima>
    </>
  );
};

// ---- Los cinco bloques ----

type DatosBloque = {
  dibujo: readonly Trazo[];
  /** Renglones que se ven con el bloque cerrado: de dónde salen y cuánto miden. */
  renglones: readonly (readonly [x: number, largo: number])[];
  Contenido: React.FC<Abierto>;
};
const BLOQUES: DatosBloque[] = [
  {
    dibujo: CARRO,
    renglones: [
      [-1.4, 1.5],
      [1.2, 0.85],
    ],
    Contenido: TuCarro,
  },
  {
    dibujo: PIEZA,
    renglones: [
      [-1.4, 1.9],
      [1.2, 0.85],
    ],
    Contenido: Piezas,
  },
  {
    dibujo: LLAVE,
    renglones: [
      [-1.4, 1.7],
      [1.35, 0.7],
    ],
    Contenido: ManoDeObra,
  },
  {
    dibujo: PORCENTAJE,
    renglones: [
      [0.1, 0.9],
      [1.35, 0.7],
    ],
    Contenido: Impuesto,
  },
  { dibujo: CALENDARIO, renglones: [[-1.4, 2.1]], Contenido: Entrega },
];

const mezcla = (a: string, b: string, k: number) =>
  `#${new Color(a).lerp(new Color(b), k).getHexString()}`;

/** Los cinco bloques, uno abierto a la vez. La hoja siempre mide lo mismo. */
const HojaCompleta: React.FC<{ s: number }> = ({ s }) => {
  const k = g.separados(s);
  let z = -LARGO / 2;
  return BLOQUES.map(({ dibujo, renglones, Contenido }, i) => {
    const abre = g.abierto(s, i);
    const alto = entre(ALTO.cerrado, ALTO.abierto, abre) + ALTO.hueco * (1 - k);
    const tramo = [z, z + alto] as const;
    z += alto + ALTO.hueco * k;
    return (
      <BloqueHoja
        key={i}
        tramo={tramo}
        ancho={HOJA}
        alza={ALZA * abre * k}
        color={mezcla(COLOR.apagado, COLOR.cal, abre + (1 - abre) * (1 - k))}
      >
        <Encima cuanto={g.renglones(s) * (1 - avance(abre, [0, 0.2]))}>
          <Icono
            dibujo={dibujo}
            en={[-1.85, ALTO.cerrado / 2]}
            medida={0.42}
            color={COLOR.bordeFuerte}
          />
          {renglones.map(([x, largo]) => (
            <Barra key={x} en={[x, ALTO.cerrado / 2]} largo={largo} color={TINTA_PALIDA} />
          ))}
        </Encima>
        {abre > 0 ? <Contenido mide={alto} ve={(fin) => g.seVe(s, i, fin)} /> : null}
      </BloqueHoja>
    );
  });
};

/** La hoja que no sirve para comparar: un renglón y un precio. */
const UnSoloPrecio: React.FC<{ escrito: number }> = ({ escrito }) => (
  <BloqueHoja tramo={[-LARGO / 2, LARGO / 2]} ancho={HOJA}>
    <Encima cuanto={escrito}>
      <Barra en={[-1.95, 0.62]} largo={1.7} alto={0.26} color={COLOR.corte} />
      <Barra en={[-1.95, 1.06]} largo={1.1} color={COLOR.apagado} />
      <Barra en={[-2.02, 4.5]} largo={4.04} alto={1.5} radio={0.2} color={LUGAR} />
      <Escrita texto="Total" en={[-1.7, 4.78]} alto={0.84} />
      <Barra encima en={[0.42, 4.5]} largo={1.3} alto={0.5} radio={0.14} color={COLOR.principal} />
    </Encima>
  </BloqueHoja>
);

/** Segundos 0 a 28: la hoja de un solo precio se vuelve una de cinco bloques. */
export const TomaHoja: Escena["Piezas"] = ({ s }) => {
  const k = avance(s, [0, 28.5]);
  const completa = g.hojaCompleta(s);
  return (
    <Toma
      vista={{ ...VISTA_HOJA, azimut: 84 + 3 * k, zoom: VISTA_HOJA.zoom * (1 + 0.015 * k) }}
      sombra={{ centro: [0, 0, 0], radio: 4.6 }}
    >
      <Piso arriba={0} />
      <Base centro={[0, 0]} medida={[HOJA + 0.36, LARGO + 0.36]} arriba={0} />
      {completa < 1 ? (
        <group userData={{ parte: { desde: completa, hasta: 1 } }}>
          <UnSoloPrecio escrito={g.unPrecio(s)} />
        </group>
      ) : null}
      <Encima cuanto={completa}>
        <HojaCompleta s={s} />
      </Encima>
    </Toma>
  );
};
