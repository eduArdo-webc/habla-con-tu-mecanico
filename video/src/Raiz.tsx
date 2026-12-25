import { Composition, Still } from "remotion";
import { RegistroCotizacion } from "./cotizacion/index.tsx";
import { RegistroDerechos } from "./derechos/index.tsx";
import { DURACION, FPS } from "./guion.ts";
import { Portada } from "./Portada.tsx";
import { RegistroPartes } from "./partes/index.tsx";
import { RegistroServicio } from "./servicio/index.tsx";
import { ALTO, ANCHO } from "./tema.ts";
import { RegistroTestigos } from "./testigos/index.tsx";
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
    <RegistroPartes />
    <RegistroTestigos />
    <RegistroServicio />
    <RegistroCotizacion />
    <RegistroDerechos />
  </>
);
