import { MathUtils, Quaternion, Vector3 } from "three";
import { enPantalla, mezclarVistas, type Vista } from "../camara.ts";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { BALATA } from "../frenos/medidas.ts";
import { avance } from "../guion.ts";
import { BalataVieja, Caja } from "../objetos/Caja.tsx";
import type { MedidaCaja } from "../objetos/cajas.ts";
import { Palabra } from "../objetos/Palabra.tsx";
import type { Escena } from "../objetos/pelicula.tsx";
import { Placa } from "../objetos/Placa.tsx";
import { entre } from "../objetos/tiempo.ts";
import { Etiqueta } from "../Rotulos.tsx";
import { COLOR } from "../tema.ts";
import { Fundido, Toma } from "../Toma.tsx";
import * as g from "./guion.ts";

const grados = MathUtils.degToRad;

const VISTA_DOS: Vista = {
  objetivo: [0, 0.5, 0],
  azimut: 45,
  elevacion: 28,
  distancia: 24,
  zoom: 2.04,
  dx: -14,
  dy: -186,
};
/** De cerca, para leer el nombre de la caja. */
const VISTA_CERCA: Vista = {
  ...VISTA_DOS,
  objetivo: [0.18, 0.5, 0.26],
  zoom: 2.9,
  dx: 0,
  dy: -130,
};
const GIRO = grados(28); // la mesa se voltea hacia la luz para que los frentes no queden oscuros

const vistaPiezas = (s: number): Vista => {
  const vista = mezclarVistas(VISTA_DOS, VISTA_CERCA, avance(s, [24.7, 26.7]) - g.aUnLado(s));
  return { ...vista, zoom: vista.zoom * (1 + 0.02 * avance(s, [30.4, 35.6])) };
};

/** Lugar en la imagen de un punto de la mesa. */
const enMesa = (s: number, x: number, y: number, z: number) =>
  enPantalla(vistaPiezas(s), [
    x * Math.cos(GIRO) + z * Math.sin(GIRO),
    y,
    z * Math.cos(GIRO) - x * Math.sin(GIRO),
  ]);

export const CAJA_VIEJA = { medida: [1.7, 0.62, 1.1] as MedidaCaja, x: -0.74, z: 0.62 };
const CAJA_NUEVA = { medida: [1.6, 1.3, 0.7] as MedidaCaja, x: 0.93, z: -0.42 };

export const CENTRO_BALATA = (BALATA.radioPlaca[0] + BALATA.radioPlaca[1]) / 2;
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

const eje = (x: number, y: number, z: number) => new Vector3(x, y, z);
const ACOSTADA = new Quaternion().setFromAxisAngle(eje(0, 0, 1), grados(-90));
const RECARGADA = new Quaternion()
  .setFromAxisAngle(eje(0, 0, 1), grados(26))
  .multiply(new Quaternion().setFromAxisAngle(eje(0, 1, 0), grados(125)));
const FONDO = 0.17; // acostada en el fondo de la caja
const ARRIBA = 1.62; // libra la caja para poder voltearse

/** Dónde va la balata vieja, medida desde el centro de su caja. */
export const poseBalata = (s: number) => {
  const sale = g.asomada(s);
  if (sale === 0) {
    return { lugar: eje(0, entre(2.35, FONDO, g.guardada(s)), 0), giro: ACOSTADA.clone() };
  }
  // Sube derecho, se voltea arriba y baja recargada en la orilla
  const [sube, voltea, baja] = [
    avance(sale, [0, 0.4]),
    avance(sale, [0.3, 0.72]),
    avance(sale, [0.62, 1]),
  ];
  return {
    lugar: eje(-0.5 * voltea, entre(entre(FONDO, ARRIBA, sube), 0.74, baja), 0),
    giro: ACOSTADA.clone().slerp(RECARGADA, voltea),
  };
};

/** Cuánto abre cada solapa: de abierta a cerrada. Las de los lados cierran primero. */
export const solapas = (s: number) => {
  const cierra = g.tapas(s);
  const lados = avance(cierra, [0, 0.6]);
  const largas = avance(cierra, [0.35, 1]);
  return {
    frente: { largo: 0.54, abre: entre(128, -89, largas) },
    atras: { largo: 0.54, abre: entre(32, -89, largas) },
    izquierda: { largo: 0.42, abre: entre(105, -95, lados) },
    derecha: { largo: 0.42, abre: entre(138, -95, lados) },
  };
};

/** Segundos 24 a 35: la balata vieja se guarda en su caja y luego se enseña junto a la nueva. */
export const TomaPiezas: Escena["Piezas"] = ({ s }) => {
  const k = g.aUnLado(s);
  const { lugar, giro } = poseBalata(s);
  const [, altoVieja, fondoVieja] = CAJA_VIEJA.medida;
  return (
    <Toma vista={vistaPiezas(s)} sombra={{ centro: [0, 0.6, 0], radio: 3.4 }}>
      <Piso arriba={0} />
      <group rotation-y={GIRO}>
        <Base centro={[0.07, 0.2]} medida={[3.7, 2.5]} arriba={0} />
        <group position={[entre(0.05, CAJA_VIEJA.x, k), 0, entre(0.3, CAJA_VIEJA.z, k)]}>
          <Caja medida={CAJA_VIEJA.medida} color={COLOR.corte} solapas={solapas(s)} />
          <group position={[0, altoVieja / 2 - 0.02, fondoVieja / 2 + 0.003]}>
            <Placa medida={[1.46, 0.42]} radio={0.07} color={COLOR.cal} />
            <Palabra
              texto="Tu nombre"
              alto={0.27}
              color={COLOR.principalFuerte}
              position={[0, -0.09, 0.004]}
            />
          </group>
          <group position={lugar} quaternion={giro}>
            <group position-z={-CENTRO_BALATA}>
              <BalataVieja />
            </group>
          </group>
        </group>
        <Fundido cuanto={g.cajaNueva(s)}>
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
        </Fundido>
      </group>
    </Toma>
  );
};

export const EtiquetasPiezas: React.FC<{ s: number }> = ({ s }) => {
  const seVan = 1 - avance(s, [34.55, 34.9]);
  const [vieja, nueva] = [enMesa(s, -1.2, 1.0, 0.62), enMesa(s, 0.86, 1.62, -0.85)];
  return (
    <>
      <Etiqueta
        texto="Pieza vieja"
        opacidad={g.entra(s, 32.1, 0.4) * seVan}
        x={64}
        y={330}
        ancho={360}
        salida={[244, 410]}
        llegadas={[[vieja[0], vieja[1]]]}
      />
      <Etiqueta
        texto="Caja de la nueva"
        opacidad={g.entra(s, 31.6, 0.4) * seVan}
        x={500}
        y={330}
        ancho={516}
        salida={[790, 410]}
        llegadas={[[nueva[0], nueva[1]]]}
      />
    </>
  );
};
