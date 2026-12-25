import { AbsoluteFill } from "remotion";
import { MathUtils } from "three";
import { enPantalla, type Vista } from "../camara.ts";
import { Escenario } from "../Escenario.tsx";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { BALATA } from "../frenos/medidas.ts";
import { BalataVieja, Caja } from "../objetos/Caja.tsx";
import type { MedidaCaja } from "../objetos/cajas.ts";
import { Etiqueta, Titulo } from "../Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";

const grados = MathUtils.degToRad;

const VISTA: Vista = {
  objetivo: [0, 0.5, 0],
  azimut: 45,
  elevacion: 28,
  distancia: 24,
  zoom: 2.04,
  dx: -14,
  dy: -186,
};
const GIRO = grados(28); // la mesa se voltea hacia la luz para que los frentes no queden oscuros

/** Lugar en la imagen de un punto de la mesa. */
const enMesa = (x: number, y: number, z: number) =>
  enPantalla(VISTA, [
    x * Math.cos(GIRO) + z * Math.sin(GIRO),
    y,
    z * Math.cos(GIRO) - x * Math.sin(GIRO),
  ]);

const CAJA_VIEJA = { medida: [1.7, 0.62, 1.1] as MedidaCaja, x: -0.74, z: 0.62 };
const CAJA_NUEVA = { medida: [1.6, 1.3, 0.7] as MedidaCaja, x: 0.93, z: -0.42 };

const CENTRO_BALATA = (BALATA.radioPlaca[0] + BALATA.radioPlaca[1]) / 2;
const RELIEVE = 0.25; // la balata impresa en la caja apenas sobresale

/** Dibujo de una balata nueva en el frente de su caja. */
const BalataImpresa: React.FC = () => (
  <group
    position={[0, 0.74, CAJA_NUEVA.medida[2] / 2 + (BALATA.pasta + BALATA.placa) * RELIEVE]}
    scale={[0.96, 0.96, RELIEVE]}
  >
    <group rotation={[0, Math.PI / 2, 0]}>
      <group rotation-x={-Math.PI / 2}>
        <group position-z={-CENTRO_BALATA}>
          <Balata lado="exterior" distancia={0} />
        </group>
      </group>
    </group>
  </group>
);

/** Muestra de los segundos 29 a 35: la pieza vieja en su caja y, junto, la caja vacía de la nueva. */
export const MuestraDerechos: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
    <Escenario>
      <Toma vista={VISTA} sombra={{ centro: [0, 0.4, 0], radio: 3.4 }}>
        <Piso arriba={0} />
        <group rotation-y={GIRO}>
          <Base centro={[0.07, 0.2]} medida={[3.7, 2.5]} arriba={0} />
          <group position={[CAJA_VIEJA.x, 0, CAJA_VIEJA.z]}>
            <Caja
              medida={CAJA_VIEJA.medida}
              color={COLOR.corte}
              solapas={{
                frente: { largo: 0.42, abre: 128 },
                atras: { largo: 0.42, abre: 32 },
                izquierda: { largo: 0.42, abre: 105 },
                derecha: { largo: 0.42, abre: 138 },
              }}
            />
            <group position={[-0.5, 0.74, 0]} rotation-z={grados(26)}>
              <group rotation-y={grados(125)}>
                <group position-z={-CENTRO_BALATA}>
                  <BalataVieja />
                </group>
              </group>
            </group>
          </group>
          <group position={[CAJA_NUEVA.x, 0, CAJA_NUEVA.z]}>
            <Caja
              medida={CAJA_NUEVA.medida}
              color={COLOR.cal}
              franja={{ alto: 0.2, color: COLOR.liquido }}
              solapas={{
                atras: { largo: 0.6, abre: 14 },
                izquierda: { largo: 0.32, abre: 60 },
                derecha: { largo: 0.32, abre: 60 },
              }}
            />
            <BalataImpresa />
          </group>
        </group>
      </Toma>
    </Escenario>
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
      <Etiqueta
        texto="Pieza vieja"
        opacidad={1}
        x={64}
        y={330}
        ancho={360}
        salida={[244, 410]}
        llegadas={[enMesa(-1.2, 1.0, 0.62)]}
      />
      <Etiqueta
        texto="Caja de la nueva"
        opacidad={1}
        x={500}
        y={330}
        ancho={516}
        salida={[790, 410]}
        llegadas={[enMesa(0.86, 1.62, -0.85)]}
      />
    </svg>
    <Titulo renglones={["Así ves", "qué cambiaron"]} opacidad={1} />
  </AbsoluteFill>
);
