import { Composition, Still } from "remotion";
import { FPS } from "../guion.ts";
import { ALTO, ANCHO } from "../tema.ts";
import { DURACION } from "./guion.ts";
import { VideoTestigos } from "./VideoTestigos.tsx";

/** Video e imágenes de la lección "testigos". Raiz.tsx lo registra una sola vez. */
export const RegistroTestigos: React.FC = () => (
  <>
    <Composition
      id="VideoTestigos"
      component={VideoTestigos}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still
      id="PortadaTestigos"
      component={VideoTestigos}
      defaultProps={{ segundo: 2.4 }}
      width={ANCHO}
      height={ALTO}
    />
  </>
);
