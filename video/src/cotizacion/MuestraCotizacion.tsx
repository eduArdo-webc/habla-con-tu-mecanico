import { AbsoluteFill } from "remotion";
import type { Vista } from "../camara.ts";
import { Escenario } from "../Escenario.tsx";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Disco } from "../frenos/Disco.tsx";
import { BALATA, DISCO } from "../frenos/medidas.ts";
import { Amortiguador } from "../objetos/Amortiguador.tsx";
import { AMORTIGUADOR } from "../objetos/amortiguador.ts";
import { Calcomania } from "../objetos/Calcomania.tsx";
import { CALENDARIO, CARRO, LLAVE, PORCENTAJE } from "../objetos/dibujos.ts";
import { Barra, BloqueHoja, GRUESO_PAPEL } from "../objetos/Hoja.tsx";
import { Letrero } from "../objetos/Letrero.tsx";
import type { Trazo } from "../objetos/trazos.ts";
import { Titulo } from "../Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";

const VISTA: Vista = {
  objetivo: [0, 0, 0],
  azimut: 84,
  elevacion: 47,
  distancia: 44,
  zoom: 2.87,
  dx: -20,
  dy: -122,
};

const HOJA = 4.6;
const ALZA = 0.26; // el bloque activo queda más alto que los demás
const RENGLON = 1.2;
const PIEZAS = 3 * RENGLON;

/** Orillas de los cinco bloques, de la cabecera hacia abajo. */
const BLOQUES = (() => {
  const altos = [0.66, PIEZAS, 0.5, 0.5, 0.5];
  const hueco = 0.13;
  const total = altos.reduce((suma, a) => suma + a, 0) + hueco * (altos.length - 1);
  let z = -total / 2;
  return altos.map((alto) => {
    const tramo = [z, z + alto] as const;
    z += alto + hueco;
    return tramo;
  });
})();

const PALIDO = COLOR.apagado;
const TINTA_PALIDA = "#A793B0"; // "bordeFuerte" aclarado: renglones de los bloques en espera

/** Bloque que no es el del momento: papel apagado, un dibujo y sus renglones. */
const EnEspera: React.FC<{
  tramo: readonly [number, number];
  dibujo?: readonly Trazo[];
  renglones: readonly (readonly [x: number, z: number, largo: number])[];
}> = ({ tramo, dibujo, renglones }) => {
  const medio = (tramo[1] - tramo[0]) / 2;
  return (
    <BloqueHoja tramo={tramo} ancho={HOJA} color={PALIDO}>
      {dibujo ? (
        <Calcomania
          dibujo={dibujo}
          color={COLOR.bordeFuerte}
          rotation-x={-Math.PI / 2}
          position={[-1.85, 0, medio]}
          scale={0.4}
        />
      ) : null}
      {renglones.map(([x, z, largo]) => (
        <Barra key={`${x},${z}`} en={[x, medio + z]} largo={largo} color={TINTA_PALIDA} />
      ))}
    </BloqueHoja>
  );
};

const CALIDADES = ["Original", "Equivalente", "Económica"] as const;
const LETRA = 0.4;
const LUGAR = { ancho: 1.86, alto: 1.04, color: "#C6BBEC" } as const; // cuadro donde se apoya la pieza
const COLUMNA = -0.04; // donde empiezan los renglones, a la derecha de las piezas

const enRenglon = (i: number) => (i + 0.5) * RENGLON;

/** Muestra de los segundos 10 a 15: cada pieza sobre su propio renglón, con su calidad. */
export const MuestraCotizacion: React.FC = () => {
  const [carro, piezas, manoDeObra, iva, entrega] = BLOQUES;
  const centro = -1.22; // columna de las piezas
  const [escalaDisco, escalaBalata, escalaAmortiguador] = [0.335, 1.06, 0.66];
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      <Escenario>
        <Toma vista={VISTA} sombra={{ centro: [0, 0, 0], radio: 4.6 }}>
          <Piso arriba={0} />
          <Base
            centro={[0, 0]}
            medida={[HOJA + 0.36, BLOQUES[4][1] - BLOQUES[0][0] + 0.36]}
            arriba={0}
          />
          <EnEspera
            tramo={carro}
            dibujo={CARRO}
            renglones={[
              [-1.4, -0.16, 1.5],
              [-1.4, 0.07, 0.9],
              [1.2, -0.05, 0.85],
            ]}
          />
          <BloqueHoja tramo={piezas} ancho={HOJA} alza={ALZA}>
            {[1, 2].map((i) => (
              <Barra
                key={i}
                en={[-2.1, i * RENGLON]}
                largo={4.2}
                alto={0.035}
                color={COLOR.apagado}
              />
            ))}
            {CALIDADES.map((calidad, i) => (
              <Barra
                key={`lugar ${calidad}`}
                en={[centro - LUGAR.ancho / 2, enRenglon(i)]}
                largo={LUGAR.ancho}
                alto={LUGAR.alto}
                radio={0.14}
                color={LUGAR.color}
              />
            ))}
            {CALIDADES.map((calidad, i) => (
              <Barra
                key={calidad}
                en={[COLUMNA, enRenglon(i) - 0.3]}
                largo={[1.1, 1.35, 1.8][i]}
                alto={0.15}
                color={COLOR.corte}
              />
            ))}
            <group
              position={[centro, (DISCO.grosor / 2) * escalaDisco, enRenglon(0) + 0.02]}
              rotation-z={Math.PI / 2}
              scale={escalaDisco}
            >
              <Disco giro={0.4} conMaza={false} />
            </group>
            <group
              position={[centro, (BALATA.pasta + BALATA.placa) * escalaBalata, enRenglon(1) + 0.04]}
              scale={escalaBalata}
            >
              <group rotation-z={-Math.PI / 2} position-z={-1.175}>
                <Balata lado="exterior" distancia={0} />
              </group>
            </group>
            <group
              position={[
                centro - (AMORTIGUADOR.largo / 2) * escalaAmortiguador,
                AMORTIGUADOR.radio * escalaAmortiguador,
                enRenglon(2) + 0.1, // su grueso lo hace verse más arriba
              ]}
              scale={escalaAmortiguador}
            >
              <Amortiguador />
            </group>
          </BloqueHoja>
          <EnEspera
            tramo={manoDeObra}
            dibujo={LLAVE}
            renglones={[
              [-1.4, 0, 1.7],
              [1.35, 0, 0.7],
            ]}
          />
          <EnEspera
            tramo={iva}
            dibujo={PORCENTAJE}
            renglones={[
              [0.1, 0, 0.9],
              [1.35, 0, 0.7],
            ]}
          />
          <EnEspera tramo={entrega} dibujo={CALENDARIO} renglones={[[-1.4, 0, 2.1]]} />
        </Toma>
      </Escenario>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
        {CALIDADES.map((calidad, i) => (
          <Letrero
            key={calidad}
            texto={calidad}
            vista={VISTA}
            ancla="start"
            cara={(derecha, arriba) => [
              COLUMNA + derecha,
              GRUESO_PAPEL + ALZA,
              piezas[0] + enRenglon(i) + 0.3 - arriba,
            ]}
            alto={LETRA}
            color={COLOR.principalFuerte}
          />
        ))}
      </svg>
      <Titulo renglones={["2. Cada pieza", "y su calidad"]} opacidad={1} />
    </AbsoluteFill>
  );
};
