import { Composition, Still } from "remotion";
import { FPS } from "../guion.ts";
import { ALTO, ANCHO } from "../tema.ts";
import { DURACION } from "./guion.ts";
import { VideoDerechos } from "./VideoDerechos.tsx";

/** Video e imágenes de la lección "derechos". Raiz.tsx lo registra una sola vez. */
export const RegistroDerechos: React.FC = () => (
  <>
    <Composition
      id="VideoDerechos"
      component={VideoDerechos}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still
      id="PortadaDerechos"
      component={VideoDerechos}
      defaultProps={{ segundo: 4.4 }}
      width={ANCHO}
      height={ALTO}
    />
  </>
);
