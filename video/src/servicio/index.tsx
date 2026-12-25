import { Composition, Still } from "remotion";
import { FPS } from "../guion.ts";
import { ALTO, ANCHO } from "../tema.ts";
import { DURACION } from "./guion.ts";
import { VideoServicio } from "./VideoServicio.tsx";

/** Video y portada de la lección "servicio". Raiz.tsx los registra una sola vez. */
export const RegistroServicio: React.FC = () => (
  <>
    <Composition
      id="VideoServicio"
      component={VideoServicio}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still
      id="PortadaServicio"
      component={VideoServicio}
      width={ANCHO}
      height={ALTO}
      defaultProps={{ segundo: 0.5 }}
    />
  </>
);
