import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Escenario } from "./Escenario.tsx";
import { avance, TITULOS, VEREDICTOS } from "./guion.ts";
import { Pastilla, Titulo, visible, type Veredicto } from "./Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "./tema.ts";
import { EtiquetasFreno, TomaFreno } from "./tomas/TomaFreno.tsx";
import { EtiquetasPastas, TomaPastas } from "./tomas/TomaPastas.tsx";
import {
  MarcasDiscos,
  TomaDelgado,
  TomaFinal,
  TomaLiso,
  TomaRectificado,
  TomaSurcos,
} from "./tomas/TomasDiscos.tsx";

/** Veredicto que acompaña a cada título de los discos. */
const PASTILLAS: Record<string, { tipo: Veredicto; texto: string; desde: number }> = {
  "Liso y sin vibración:": {
    tipo: "bien",
    texto: "no hace falta rectificar",
    desde: VEREDICTOS.liso,
  },
  "Con surcos": { tipo: "cuidado", texto: "sí conviene rectificar", desde: VEREDICTOS.surcos },
  "Muy delgado:": { tipo: "peligro", texto: "toca disco nuevo", desde: VEREDICTOS.delgado },
};

/** Video de la lección de frenos: 52 segundos, sin sonido. */
export const VideoFrenos: React.FC = () => {
  const s = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      <Escenario>
        <TomaFreno s={s} />
        <TomaPastas s={s} />
        <TomaRectificado s={s} />
        <TomaLiso s={s} />
        <TomaSurcos s={s} />
        <TomaDelgado s={s} />
        <TomaFinal s={s} />
      </Escenario>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
        <EtiquetasFreno s={s} />
        <EtiquetasPastas s={s} />
        <MarcasDiscos s={s} />
      </svg>
      {TITULOS.map(({ renglones, tramo }) => {
        const opacidad = visible(s, tramo);
        const pastilla = PASTILLAS[renglones[0]];
        return opacidad > 0 ? (
          <Titulo key={renglones[0]} renglones={renglones} opacidad={opacidad}>
            {pastilla ? (
              <Pastilla
                tipo={pastilla.tipo}
                texto={pastilla.texto}
                aparece={avance(s, [pastilla.desde, pastilla.desde + 0.35])}
              />
            ) : null}
          </Titulo>
        ) : null;
      })}
    </AbsoluteFill>
  );
};
