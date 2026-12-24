import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { camara, enPantalla } from "./camara.ts";
import { Balata } from "./frenos/Balata.tsx";
import { Base } from "./frenos/Base.tsx";
import { Caliper } from "./frenos/Caliper.tsx";
import { Disco } from "./frenos/Disco.tsx";
import { BALATA, lugares, PEDAL, PISO } from "./frenos/medidas.ts";
import { Pedal } from "./frenos/Pedal.tsx";
import { Soporte } from "./frenos/Soporte.tsx";
import { luces } from "./luces.ts";
import { estado } from "./movimiento.ts";
import { crearDibujante } from "./revelado.ts";
import { Etiqueta, Titulo } from "./Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "./tema.ts";

/** Lugar del pedal en la maqueta. */
const LUGAR_PEDAL = [1.76, 0, 0.06] as const;

/** Punto de una balata a donde llega su línea: la punta de arriba, para no tapar el apretón. */
const cantoDeBalata = (x: number) => {
  const angulo = 0.45;
  const radio = BALATA.radioPasta[1];
  return enPantalla(x, radio * Math.sin(angulo), radio * Math.cos(angulo));
};

/** Punto en la orilla de arriba de la zapata del pedal, que se mueve con ella. */
const puntoDelPedal = (avance: number) => {
  const giro = -avance * PEDAL.recorrido;
  const x = PEDAL.punta[0] - 0.03;
  const y = PEDAL.punta[1] + 0.17;
  return enPantalla(
    LUGAR_PEDAL[0] + x * Math.cos(giro) - y * Math.sin(giro),
    PEDAL.altura + x * Math.sin(giro) + y * Math.cos(giro),
    LUGAR_PEDAL[2] - 0.22
  );
};

const Escena: React.FC = () => {
  const { pedal, interior, exterior, giro } = estado(useCurrentFrame() / useVideoConfig().fps);
  const { pastaInterior, pastaExterior, respaldoInterior, cuerpo } = lugares(interior, exterior);
  return (
    <>
      <ThreeCanvas
        width={ANCHO}
        height={ALTO}
        camera={camara}
        shadows="percentage"
        flat
        dpr={1}
        gl={crearDibujante}
      >
        <primitive object={luces} />
        <mesh rotation-x={-Math.PI / 2} position-y={PISO} receiveShadow>
          <planeGeometry args={[90, 90]} />
          <meshLambertMaterial color={COLOR.fondo} />
        </mesh>
        <Base centro={[-0.16, 0.2]} medida={[1.9, 2.5]} />
        <Soporte corte />
        <Disco giro={giro} />
        <Balata lado="interior" distancia={pastaInterior} />
        <Balata lado="exterior" distancia={pastaExterior} />
        <Caliper corte corrimiento={cuerpo} piston={respaldoInterior} />
        <Base centro={[LUGAR_PEDAL[0] + 0.02, LUGAR_PEDAL[2]]} medida={[1.2, 0.85]} />
        <group position={LUGAR_PEDAL}>
          <Pedal avance={pedal} />
        </group>
      </ThreeCanvas>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
        <Etiqueta
          texto="Balatas"
          x={64}
          y={330}
          ancho={280}
          salida={[230, 400]}
          llegadas={[
            cantoDeBalata(-pastaInterior - BALATA.pasta / 2),
            cantoDeBalata(pastaExterior + BALATA.pasta / 2),
          ]}
        />
        <Etiqueta
          texto="Disco"
          x={792}
          y={330}
          ancho={224}
          salida={[800, 374]}
          llegadas={[enPantalla(0.125, 0.95, -0.7)]}
        />
        <Etiqueta
          texto="Pedal"
          x={792}
          y={500}
          ancho={224}
          salida={[990, 560]}
          llegadas={[puntoDelPedal(pedal)]}
        />
      </svg>
    </>
  );
};

/** Prueba de 5 segundos: se pisa el pedal y las balatas aprietan el disco. */
export const PruebaFrenos: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
    <Escena />
    <Titulo renglones={["Pisas el pedal"]} sale={1.8} />
    <Titulo renglones={["Las balatas", "aprietan el disco"]} entra={1.85} />
  </AbsoluteFill>
);
