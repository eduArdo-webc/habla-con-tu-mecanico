import { useMemo } from "react";
import { MathUtils } from "three";
import { enPantalla, type Vista } from "../camara.ts";
import { Carro } from "../carro/Carro.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { Celular } from "../objetos/Celular.tsx";
import * as d from "../objetos/dibujos.ts";
import {
  geometriaHerramienta,
  geometriaRondana,
  geometriaTornillo,
} from "../objetos/herramienta.ts";
import { acercar, Cuna, HACIA_LUZ, Mesa } from "../objetos/Mesa.tsx";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import type { Trazo } from "../objetos/trazos.ts";
import { Sello } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import * as g from "./guion.ts";
import * as p from "./piezas.ts";

const grados = MathUtils.degToRad;
const ESCALA = 0.1; // el carro mide 1 unidad por cada metro

// ---- Cuatro fotos antes de dejarlo ----

export const VISTA_FOTOS: Vista = {
  objetivo: [0, 0.9, 0],
  azimut: 72 - HACIA_LUZ,
  elevacion: 33,
  distancia: 30,
  zoom: 1.95,
  dx: 0,
  dy: -75,
};

const CELULAR_FOTOS = [2.95, 1.62] as const;
const CUADROS: { dibujo: readonly Trazo[]; medida: number; voltea?: boolean; fondo: string }[] = [
  { dibujo: d.RELOJ, medida: 0.6, fondo: COLOR.tinta },
  { dibujo: d.CARRO, medida: 1.02, fondo: COLOR.liquido },
  { dibujo: d.CARRO_DE_FRENTE, medida: 0.72, fondo: COLOR.liquido },
  { dibujo: d.CARRO, medida: 1.02, voltea: true, fondo: COLOR.liquido },
];

export const TomaFotos: Escena["Piezas"] = ({ s }) => {
  const tornamesa = useMemo(() => p.geometriaTornamesa(), []);
  return (
    <Toma vista={acercar(VISTA_FOTOS, s, 0, 6)} sombra={{ centro: [0, 0.6, -0.4], radio: 4 }}>
      <Mesa>
        <Base centro={[0, -0.42]} medida={[4.3, 4.9]} arriba={0} />
        <group position={[0, 0, -0.9]}>
          <Pieza geometry={tornamesa} color={COLOR.bordeFuerte} />
          <group position-y={p.TORNAMESA.alto} rotation-y={grados(g.giroCarro(s))} scale={ESCALA}>
            <group position-x={-2.2}>
              <Carro pintura={1} />
            </group>
          </group>
        </group>
        <Cuna x={0} z={1.72} ancho={1.9} alto={0.26} />
        <Celular
          medida={CELULAR_FOTOS}
          position={[0, CELULAR_FOTOS[1] / 2 + 0.06, 1.42]}
          rotation-x={grados(-16)}
        >
          {CUADROS.map(({ dibujo, medida, voltea, fondo }, i) => (
            <group key={i} position={[i % 2 ? 0.66 : -0.66, i < 2 ? 0.34 : -0.34, 0]}>
              <Placa medida={[1.24, 0.6]} radio={0.09} color={COLOR.apagado} />
              <Fundido cuanto={g.entra(s, g.FOTOS[i])}>
                <Placa medida={[1.24, 0.6]} radio={0.09} color={fondo} position-z={0.004} />
                <Calcomania
                  dibujo={dibujo}
                  color={COLOR.cal}
                  position={[0, 0.01, 0.008]}
                  scale={[voltea ? -medida : medida, medida, 1]}
                />
              </Fundido>
            </group>
          ))}
        </Celular>
      </Mesa>
    </Toma>
  );
};

// ---- Orden de servicio ----

export const VISTA_ORDEN: Vista = {
  objetivo: [0, 1.9, 0],
  azimut: 74 - HACIA_LUZ,
  elevacion: 13,
  distancia: 30,
  zoom: 2.09,
  dx: -6,
  dy: -94,
};

const RENGLONES = [
  { dibujo: d.CALENDARIO, texto: "Fecha" },
  { dibujo: d.RELOJ, texto: "Kilometraje" },
  { dibujo: d.GASOLINA, texto: "Gasolina" },
  { dibujo: d.GOLPE, texto: "Golpes" },
];

export const TABLA = { ancho: 3.5, alto: 3.85 } as const;

export const TomaOrden: Escena["Piezas"] = ({ s }) => (
  <Toma
    vista={acercar(VISTA_ORDEN, s, g.ESCENAS.orden, 8)}
    sombra={{ centro: [0, 1.7, 0], radio: 3.4 }}
  >
    <Mesa>
      <Base centro={[0, 0]} medida={[4, 2.1]} arriba={0} />
      <Cuna x={0} z={0.3} ancho={2.6} alto={0.4} />
      <group position={[0, TABLA.alto / 2 + 0.03, 0.05]} rotation-x={grados(-8)}>
        <Placa
          medida={[TABLA.ancho, TABLA.alto]}
          radio={0.2}
          grueso={0.14}
          color={COLOR.bordeFuerte}
        />
        <group position={[0, -0.12, 0.142]}>
          <Placa medida={[3.2, 3.35]} radio={0.08} grueso={0.03} color={COLOR.cal} />
        </group>
        <Placa
          medida={[1.25, 0.34]}
          radio={0.1}
          grueso={0.18}
          position={[0, TABLA.alto / 2 - 0.17, 0.142]}
          color={COLOR.principal}
        />
        <group position-z={0.176}>
          {RENGLONES.map(({ dibujo, texto }, i) => {
            const y = 1.02 - i * 0.77;
            return (
              <group key={texto} position-y={y}>
                {i ? (
                  <Placa
                    medida={[2.9, 0.03]}
                    radio={0.01}
                    color={COLOR.apagado}
                    position-y={0.385}
                  />
                ) : null}
                <Fundido cuanto={g.entra(s, g.RENGLONES[i], 0.6)}>
                  <Placa
                    medida={[0.6, 0.6]}
                    radio={0.14}
                    color={COLOR.principal}
                    position={[-1.22, 0, 0.002]}
                  />
                  <Calcomania
                    dibujo={dibujo}
                    color={COLOR.cal}
                    position={[-1.22, 0, 0.006]}
                    scale={[0.44, 0.44, 1]}
                  />
                  <Palabra
                    texto={texto}
                    alto={0.345}
                    color={COLOR.principalFuerte}
                    ancla="izquierda"
                    position={[-0.81, -0.115, 0.004]}
                  />
                </Fundido>
                <Fundido cuanto={g.entra(s, g.RENGLONES[i] + 0.5, 0.4)}>
                  <Calcomania
                    dibujo={d.PALOMITA}
                    color={COLOR.liquido}
                    position={[1.32, 0, 0.004]}
                    scale={[0.42, 0.42, 1]}
                  />
                </Fundido>
              </group>
            );
          })}
        </group>
      </group>
    </Mesa>
  </Toma>
);

// ---- Carro en el elevador ----

export const VISTA_TALLER: Vista = {
  objetivo: [0, 1.6, 0],
  azimut: 74,
  elevacion: 15,
  distancia: 34,
  zoom: 2.33,
  dx: 16,
  dy: -72,
};
const FRENTE = grados(-30); // el frente del carro queda hacia la luz

export const TomaElevador: Escena["Piezas"] = ({ s }) => {
  const e = useMemo(
    () => ({
      postes: unir(...p.partesPostes()),
      brazos: unir(...p.partesBrazos()),
      apoyos: unir(...p.partesApoyos()),
    }),
    []
  );
  return (
    <Toma
      vista={acercar(VISTA_TALLER, s, g.ESCENAS.taller)}
      sombra={{ centro: [0, 1.4, 0], radio: 3.6 }}
    >
      <Piso arriba={0} />
      <group rotation-y={FRENTE}>
        <Base centro={[0.1, 0]} medida={[3.9, 3.5]} arriba={0} />
        <Pieza geometry={e.postes} color={COLOR.bordeFuerte} />
        <group position-y={g.subida(s)}>
          <Pieza geometry={e.brazos} color={COLOR.principal} />
          <Pieza geometry={e.apoyos} color={COLOR.tinta} aspereza={0.85} />
          <group scale={ESCALA}>
            <Carro pintura={1} />
          </group>
        </group>
      </group>
    </Toma>
  );
};

/** Señal amarilla junto a la llanta donde hallaron algo más. */
export const MarcaFalla: React.FC<{ s: number }> = ({ s }) => {
  const [x, z] = [1.1, 0.9];
  const centro = enPantalla(acercar(VISTA_TALLER, s, g.ESCENAS.taller), [
    x * Math.cos(FRENTE) + z * Math.sin(FRENTE),
    g.subida(s) + 0.32,
    z * Math.cos(FRENTE) - x * Math.sin(FRENTE),
  ]);
  const aparece = g.entra(s, 14.4) * (1 - g.entra(s, 16.6, 0.4));
  return <Sello tipo="cuidado" centro={[centro[0], centro[1]]} aparece={aparece} />;
};

// ---- Te avisan y tú autorizas ----

export const VISTA_AVISO: Vista = {
  objetivo: [0.1, 1.7, 0],
  azimut: 76 - HACIA_LUZ,
  elevacion: 14,
  distancia: 30,
  zoom: 2.06,
  dx: 2,
  dy: -108,
};
const TRABAJO = { x: 1.02, y: 0.98, z: 0.72 } as const;

export const TomaAviso: Escena["Piezas"] = ({ s }) => {
  const e = useMemo(
    () => ({
      llave: geometriaHerramienta(),
      tornillo: geometriaTornillo(),
      rondana: geometriaRondana(),
    }),
    []
  );
  return (
    <Toma
      vista={acercar(VISTA_AVISO, s, g.ESCENAS.aviso, 8)}
      sombra={{ centro: [0.2, 1.6, 0], radio: 3.6 }}
    >
      <Mesa>
        <Base centro={[0.2, 0.1]} medida={[4.5, 2.7]} arriba={0} />
        <Cuna x={-0.82} z={-0.12} ancho={1.4} alto={0.4} />
        <Celular medida={[2.05, 3.7]} position={[-0.82, 1.88, -0.4]} rotation-x={grados(-7)}>
          <Placa medida={[0.4, 0.4]} radio={0.2} color={COLOR.corte} position={[-0.62, 1.46, 0]} />
          <Placa
            medida={[0.86, 0.13]}
            radio={0.06}
            color={COLOR.bordeFuerte}
            position={[0.14, 1.46, 0]}
          />
          <Fundido cuanto={g.entra(s, g.AVISO)}>
            <group position={[-0.1, 0.5, 0]}>
              <Placa medida={[1.5, 1.3]} radio={0.16} color={COLOR.apagado} />
              {[1.16, 1.02, 0.72].map((ancho, i) => (
                <Placa
                  key={ancho}
                  medida={[ancho, 0.12]}
                  radio={0.055}
                  color={i === 2 ? COLOR.principal : COLOR.bordeFuerte}
                  position={[ancho / 2 - 0.58, 0.38 - i * 0.36, 0.004]}
                />
              ))}
            </group>
          </Fundido>
          <Fundido cuanto={g.entra(s, g.AUTORIZO)}>
            <group position={[0.06, -0.84, 0]}>
              <Placa medida={[1.62, 1.02]} radio={0.18} color={COLOR.principal} />
              <Palabra
                texto="Autorizo"
                alto={0.34}
                color={COLOR.cal}
                position={[0, 0.1, 0.004]}
                luz
              />
              <Calcomania
                dibujo={d.PALOMITA}
                color={COLOR.cal}
                position={[0, -0.22, 0.004]}
                scale={[0.4, 0.4, 1]}
              />
            </group>
          </Fundido>
        </Celular>
        <Placa
          medida={[1.5, 1.72]}
          radio={0.16}
          grueso={0.4}
          position={[TRABAJO.x, 0.86, TRABAJO.z - 0.4]}
          color={COLOR.cal}
          aspereza={0.5}
        />
        <group position={[TRABAJO.x, TRABAJO.y, TRABAJO.z]}>
          <Pieza geometry={e.rondana} color={COLOR.bordeFuerte} aspereza={0.5} />
          <group rotation-z={grados(g.giroHerramienta(s))}>
            <Pieza geometry={e.tornillo} color={COLOR.corte} aspereza={0.5} />
            <Pieza geometry={e.llave} color={COLOR.principal} aspereza={0.5} />
          </group>
        </group>
      </Mesa>
    </Toma>
  );
};
