import { Composition, Still } from "remotion";
import { DURACION, FPS } from "./guion.ts";
import { Portada } from "./Portada.tsx";
import { ALTO, ANCHO } from "./tema.ts";
import { VideoFrenos } from "./VideoFrenos.tsx";

export const Raiz: React.FC = () => (
  <>
    <Composition
      id="VideoFrenos"
      component={VideoFrenos}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still id="Portada" component={Portada} width={ANCHO} height={ALTO} />
  </>
);
