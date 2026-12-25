import { AbsoluteFill } from "remotion";
import { VISTA_FRENO } from "./camara.ts";
import { Escenario } from "./Escenario.tsx";
import { TITULOS } from "./guion.ts";
import { Titulo } from "./Rotulos.tsx";
import { COLOR } from "./tema.ts";
import { TomaFreno } from "./tomas/TomaFreno.tsx";

const FRENADO = 20.5; // segundo del video con las balatas apretadas

/** Imagen de portada. Abajo queda libre para el botón de la página. */
export const Portada: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLOR.fondo }}>
    <Escenario>
      <TomaFreno s={FRENADO} vista={{ ...VISTA_FRENO, dy: VISTA_FRENO.dy + 82 }} />
    </Escenario>
    <Titulo renglones={TITULOS[0].renglones} opacidad={1} />
  </AbsoluteFill>
);
