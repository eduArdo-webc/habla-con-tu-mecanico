import { AbsoluteFill } from "remotion";
import { enPantalla, type Vista } from "../camara.ts";
import { FILTRO, LUGAR_FILTRO } from "../carro/motor.ts";
import { Motor } from "../carro/Motor.tsx";
import { NATURAL, Pintado } from "../carro/Pintura.tsx";
import * as t from "../carro/trozos.ts";
import { Escenario } from "../Escenario.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import type { Sombra } from "../luces.ts";
import { Etiqueta, Titulo } from "../Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "../tema.ts";
import { Toma } from "../Toma.tsx";
import { aceiteCharola, charola, PISO_TALLER, poste } from "./piezas.ts";

const VISTA_MOTOR: Vista = {
  objetivo: [0.5, 0.3, -0.9],
  azimut: 50,
  elevacion: 21,
  distancia: 34,
  zoom: 1,
  dx: 14,
  dy: -82,
};
const SOMBRA_MOTOR: Sombra = { centro: [0.5, -0.5, -1], radio: 8.5 };

const ESCALA_BASE = 2;
const VIEJO = { ...NATURAL, cuerpo: "#54426B", tapa: "#6E5A7E", hule: COLOR.tinta };

/** Qué tan lejos de su lugar va el filtro nuevo. */
const FALTA = 1.45;
const [FX, FY, FZ] = LUGAR_FILTRO;
const LUGAR_CHAROLA = [3.3, PISO_TALLER, -0.7] as const;
const LUGAR_VIEJO = [3.0, PISO_TALLER + 0.22 + FILTRO.radio, -0.2] as const;

/** Muestra de "Filtro de aceite nuevo" (segundos 11 a 16). */
export const MuestraServicio: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
    <Escenario>
      <Toma vista={VISTA_MOTOR} sombra={SOMBRA_MOTOR}>
        <group position-y={PISO_TALLER} scale={ESCALA_BASE}>
          <Piso arriba={0} />
          <Base centro={[0.42, -0.6]} medida={[4.3, 4.6]} arriba={0} />
        </group>
        <Pintado trozos={poste()} />
        <Motor sin={["filtro"]} />
        <Pintado trozos={t.cajaVelocidades()} />
        <Pintado trozos={t.alternador()} />
        <Pintado trozos={t.arranque()} />
        <group position={[FX + FALTA, FY, FZ]}>
          <Pintado trozos={t.filtroAceite()} />
        </group>
        <group position={LUGAR_CHAROLA}>
          <Pintado trozos={charola()} />
          <Pintado trozos={aceiteCharola()} />
        </group>
        <group position={LUGAR_VIEJO} rotation-y={0.9}>
          <Pintado trozos={t.filtroAceite()} paleta={VIEJO} />
        </group>
      </Toma>
    </Escenario>
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
      <Etiqueta
        texto="Nuevo"
        opacidad={1}
        x={770}
        y={590}
        ancho={246}
        salida={[893, 670]}
        llegadas={[enPantalla(VISTA_MOTOR, [FX + FALTA + 1.1, FY + 0.6, FZ])]}
      />
      <Etiqueta
        texto="Viejo"
        opacidad={1}
        x={796}
        y={1116}
        ancho={220}
        salida={[880, 1126]}
        llegadas={[enPantalla(VISTA_MOTOR, [LUGAR_VIEJO[0] + 0.9, LUGAR_VIEJO[1] + 0.35, -0.95])]}
      />
    </svg>
    <Titulo renglones={["Filtro de aceite", "nuevo"]} opacidad={1} />
  </AbsoluteFill>
);
