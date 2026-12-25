import { useMemo } from "react";
import { MathUtils } from "three";
import type { Vista } from "../camara.ts";
import { Base } from "../frenos/Base.tsx";
import { Pieza } from "../frenos/Pieza.tsx";
import { ROTULO } from "../fuentes.ts";
import { avance } from "../guion.ts";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { SELLADO as DIBUJO_SELLO } from "../objetos/dibujos.ts";
import { acercar, Cuna, HACIA_LUZ, Mesa } from "../objetos/Mesa.tsx";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { entre } from "../objetos/tiempo.ts";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import * as g from "./guion.ts";
import * as p from "./piezas.ts";

const grados = MathUtils.degToRad;
const ACOSTADO = -Math.PI / 2;

// ---- Garantía por escrito ----

export const VISTA_GARANTIA: Vista = {
  objetivo: [0, 0.3, 0],
  azimut: 78 - HACIA_LUZ,
  elevacion: 47,
  distancia: 30,
  zoom: 2.07,
  dx: 3,
  dy: -75,
};
const NOTA = { x: -0.42, ancho: 3, alto: 3.3 } as const;
const PAPEL = 0.05;
const DESCANSO = [1.72, -0.55] as const; // donde se queda el sello de goma
const SELLADO = [0.35, 0.98] as const; // donde aprieta

/** Lugar del sello de goma: se levanta, va sobre la nota, aprieta, y regresa a su lugar. */
export const lugarGoma = (s: number) => {
  const va = g.vaYViene(s);
  return [
    entre(DESCANSO[0], SELLADO[0], va),
    g.alturaSello(s, PAPEL),
    entre(DESCANSO[1], SELLADO[1], va),
  ] as const;
};

export const TomaGarantia: Escena["Piezas"] = ({ s }) => {
  const e = useMemo(() => ({ goma: p.geometriaGoma(), mango: p.geometriaMango() }), []);
  return (
    <Toma
      vista={acercar(VISTA_GARANTIA, s, g.ESCENAS.garantia, 8)}
      sombra={{ centro: [0, 0.5, 0], radio: 3.6 }}
    >
      <Mesa>
        <Base centro={[0.1, 0]} medida={[4.5, 3.8]} arriba={0} />
        <group position-x={NOTA.x} rotation-x={ACOSTADO}>
          <Placa medida={[NOTA.ancho, NOTA.alto]} radio={0.1} grueso={PAPEL} color={COLOR.cal} />
          <group position-z={PAPEL + 0.003}>
            <Palabra
              texto="Garantía"
              letra={ROTULO}
              alto={0.6}
              color={COLOR.principalFuerte}
              position={[0, 0.98, 0]}
            />
            {[2.4, 2.1, 2.3].map((ancho, i) => (
              <Placa
                key={ancho}
                medida={[ancho, 0.15]}
                radio={0.07}
                color={i === 0 ? COLOR.corte : COLOR.apagado}
                position={[ancho / 2 - 1.2, 0.52 - i * 0.36, 0]}
              />
            ))}
            <Placa
              medida={[1, 0.06]}
              radio={0.025}
              color={COLOR.bordeFuerte}
              position={[-0.7, -1.22, 0]}
            />
            <Fundido cuanto={g.pintado(s)}>
              <Calcomania
                dibujo={DIBUJO_SELLO}
                color={COLOR.liquido}
                position={[SELLADO[0] - NOTA.x, -SELLADO[1], 0.002]}
                rotation-z={grados(10)}
                scale={[1.1, 1.1, 1]}
              />
            </Fundido>
          </group>
        </group>
        <group position={[...lugarGoma(s)]}>
          <Pieza geometry={e.goma} color={COLOR.tinta} aspereza={0.85} />
          <Pieza geometry={e.mango} color={COLOR.principal} aspereza={0.5} />
        </group>
      </Mesa>
    </Toma>
  );
};

// ---- Carpeta con tus papeles ----

export const VISTA_PAPELES: Vista = {
  objetivo: [0, 1.9, 0],
  azimut: 75 - HACIA_LUZ,
  elevacion: 13,
  distancia: 30,
  zoom: 2.18,
  dx: -6,
  dy: -75,
};
const NOMBRES = ["Orden", "Cotización", "Mensajes", "Nota"];
const TOPE = 4.02; // más arriba, los papeles rozarían el título
const CARPETA = { ancho: 3.7, atras: 2.2, frente: 1.72, fondo: 0.62 } as const;

export const TomaPapeles: Escena["Piezas"] = ({ s }) => (
  <Toma
    vista={acercar(VISTA_PAPELES, s, g.ESCENAS.papeles)}
    sombra={{ centro: [0, 1.7, 0], radio: 3.5 }}
  >
    <Mesa>
      <Base centro={[0, 0]} medida={[4.3, 2]} arriba={0} />
      <Placa
        medida={[CARPETA.ancho, CARPETA.atras]}
        radio={0.16}
        grueso={0.07}
        position={[0, CARPETA.atras / 2, -CARPETA.fondo / 2 - 0.07]}
        color={COLOR.liquido}
      />
      <Placa
        medida={[CARPETA.ancho, 0.12]}
        radio={0.03}
        grueso={CARPETA.fondo + 0.04}
        position={[0, 0.06, -CARPETA.fondo / 2 - 0.02]}
        color={COLOR.liquido}
      />
      {NOMBRES.map((nombre, i) => {
        const dentro = g.papelDentro(s, i);
        // Cada papel entra detrás de los que ya están: así no les tapa el nombre
        const alto = 2.31 + i * 0.47;
        return (
          <Fundido key={nombre} cuanto={g.entra(s, g.PAPELES[i], 0.35)}>
            <group
              position={[0, entre(Math.min(alto + 0.62, TOPE), alto, dentro), 0.19 - i * 0.13]}
            >
              <Placa
                medida={[3.2, alto - 0.14]}
                radio={0.08}
                grueso={0.03}
                position-y={-(alto - 0.14) / 2}
                color={i % 2 ? COLOR.piston : COLOR.cal}
              />
              <Fundido cuanto={g.conNombre(s, i)}>
                <Palabra
                  texto={nombre}
                  alto={0.33}
                  color={COLOR.principalFuerte}
                  ancla="izquierda"
                  position={[-1.4, -0.34, 0.034]}
                />
                <Placa
                  medida={[0.62, 0.12]}
                  radio={0.055}
                  color={COLOR.corte}
                  position={[1.1, -0.24, 0.034]}
                />
              </Fundido>
            </group>
          </Fundido>
        );
      })}
      <Placa
        medida={[CARPETA.ancho, CARPETA.frente]}
        radio={0.16}
        grueso={0.07}
        position={[0, CARPETA.frente / 2, CARPETA.fondo / 2]}
        color={COLOR.principal}
      />
      <group position={[0, CARPETA.frente / 2, CARPETA.fondo / 2 + 0.074]}>
        <Placa medida={[2.7, 0.78]} radio={0.12} color={COLOR.cal} />
        <Palabra
          texto="Tus papeles"
          alto={0.44}
          color={COLOR.principalFuerte}
          position={[0, -0.14, 0.004]}
        />
      </group>
    </Mesa>
  </Toma>
);

// ---- Mostrador de PROFECO, sin su logotipo ----

export const VISTA_MOSTRADOR: Vista = {
  objetivo: [0, 1.7, 0],
  azimut: 73 - HACIA_LUZ,
  elevacion: 13,
  distancia: 32,
  zoom: 2.22,
  dx: 1,
  dy: -132,
};
const CUBIERTA = 1.2;

export const TomaMostrador: Escena["Piezas"] = ({ s }) => {
  const llega = g.llegada(s);
  return (
    <Toma
      vista={acercar(VISTA_MOSTRADOR, s, g.ESCENAS.mostrador, 6)}
      sombra={{ centro: [0, 1.7, 0], radio: 3.8 }}
    >
      <Mesa>
        <Base centro={[0, -0.1]} medida={[4.6, 2.1]} arriba={0} />
        <Placa
          medida={[4, CUBIERTA - 0.14]}
          radio={0.08}
          grueso={1.3}
          position={[0, (CUBIERTA - 0.14) / 2, -0.75]}
          color={COLOR.principal}
        />
        <Placa medida={[3.5, 0.62]} radio={0.1} color={COLOR.liquido} position={[0, 0.52, 0.555]} />
        <Placa
          medida={[4.3, 0.16]}
          radio={0.05}
          grueso={1.62}
          position={[0, CUBIERTA - 0.08, -0.91]}
          color={COLOR.cal}
        />
        {[-1.75, 1.75].map((x) => (
          <Placa
            key={x}
            medida={[0.18, 1.9]}
            radio={0.04}
            grueso={0.18}
            position={[x, CUBIERTA + 0.93, -0.62]}
            color={COLOR.bordeFuerte}
          />
        ))}
        <group position={[0, 3.32, -0.62]}>
          <Placa medida={[4.1, 1.05]} radio={0.16} grueso={0.26} color={COLOR.principalFuerte} />
          <Palabra
            texto="PROFECO"
            letra={ROTULO}
            alto={0.84}
            color={COLOR.cal}
            position={[0, -0.3, 0.264]}
            luz
          />
        </group>
        <Cuna x={0} z={0.02} ancho={1.5} alto={CUBIERTA + 0.36} />
        <Fundido cuanto={g.entra(s, 47.5, 0.6)}>
          <group
            position={[
              0,
              CUBIERTA + 0.02 + 0.32 * (1 - avance(llega, [0.55, 1])),
              entre(2, 0.34, avance(llega, [0, 0.85])),
            ]}
            rotation-x={grados(-12)}
          >
            <Placa
              medida={[1.95, 1.36]}
              radio={0.1}
              grueso={0.05}
              position={[0, 0.72, -0.16]}
              color={COLOR.liquido}
            />
            <Placa
              medida={[1.7, 1.36]}
              radio={0.06}
              grueso={0.07}
              position={[0, 0.79, -0.1]}
              color={COLOR.cal}
            />
            <Placa
              medida={[1.95, 1.3]}
              radio={0.1}
              grueso={0.05}
              position={[0, 0.65, -0.02]}
              color={COLOR.principal}
            />
            <Placa
              medida={[1.68, 0.5]}
              radio={0.08}
              color={COLOR.cal}
              position={[0, 0.68, 0.034]}
            />
            <Palabra
              texto="Tus papeles"
              alto={0.275}
              color={COLOR.principalFuerte}
              position={[0, 0.59, 0.038]}
            />
          </group>
        </Fundido>
      </Mesa>
    </Toma>
  );
};
