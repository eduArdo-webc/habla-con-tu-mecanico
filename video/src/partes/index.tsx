import { Composition, Still } from "remotion";
import { FPS } from "../guion.ts";
import { ALTO, ANCHO } from "../tema.ts";
import { DURACION } from "./guion.ts";
import { VideoPartes } from "./VideoPartes.tsx";

/** Video y portada de la lección "partes". Raiz.tsx los registra una sola vez. */
export const RegistroPartes: React.FC = () => (
  <>
    <Composition
      id="VideoPartes"
      component={VideoPartes}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still
      id="PortadaPartes"
      component={VideoPartes}
      width={ANCHO}
      height={ALTO}
      defaultProps={{ segundo: 4 }}
    />
  </>
);
