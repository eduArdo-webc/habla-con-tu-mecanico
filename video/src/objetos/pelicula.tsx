import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { Escenario } from "../Escenario.tsx";
import { avance } from "../guion.ts";
import { Pastilla, Titulo, visible } from "../Rotulos.tsx";
import { ALTO, ANCHO, COLOR } from "../tema.ts";
import { useLetras } from "./letras.ts";
import { ENTRA, SALE, type Letrero } from "./tiempo.ts";

/** Una escena: cuándo empieza a cambiarse por ella, sus piezas y lo que lleva escrito encima. */
export type Escena = {
  desde: number;
  /** Segundos que tarda en irse la anterior y en llegar esta. Más lento si la imagen es muy oscura. */
  sale?: number;
  entra?: number;
  Piezas: React.FC<{ s: number }>;
  Encima?: React.FC<{ s: number }>;
};

/** Momento en que ya no se ve la escena anterior y empieza a verse esta. */
const relevo = ({ desde, sale = SALE }: Escena) => (desde <= 0 ? desde : desde + sale);

/**
 * Velo del color del fondo que tapa el cambio de escena: sube parejo, se cambia la escena y baja
 * parejo. Así la luz de la imagen nunca cambia de golpe.
 */
const velo = (s: number, escena: Escena) =>
  escena.desde <= 0
    ? 0
    : Math.min(
        avance(s, [escena.desde, relevo(escena)], Easing.linear),
        1 - avance(s, [relevo(escena), relevo(escena) + (escena.entra ?? ENTRA)], Easing.linear)
      );

/** Todo un video: escenas que se funden una con otra y sus títulos. */
export const Pelicula: React.FC<{
  escenas: readonly Escena[];
  letreros: readonly Letrero[];
  /** Segundo que se dibuja; si falta, el del video. */
  segundo?: number;
}> = ({ escenas, letreros, segundo }) => {
  const cuadro = useCurrentFrame() / useVideoConfig().fps;
  const s = segundo ?? cuadro;
  if (!useLetras()) return null;
  const { desde, Piezas, Encima } = escenas.findLast((escena) => s >= relevo(escena)) ?? escenas[0];
  const tapado = Math.max(...escenas.map((escena) => velo(s, escena)));
  return (
    <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
      <Escenario>
        <Piezas key={desde} s={s} />
      </Escenario>
      <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} style={{ position: "absolute", inset: 0 }}>
        {Encima ? <Encima s={s} /> : null}
      </svg>
      <AbsoluteFill style={{ backgroundColor: COLOR.fondo, opacity: tapado }} />
      {letreros.map(({ renglones, tramo, pastilla }) => {
        const opacidad = visible(s, tramo);
        return opacidad > 0 ? (
          <Titulo key={tramo[0]} renglones={renglones} opacidad={opacidad}>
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
