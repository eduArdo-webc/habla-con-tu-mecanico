import { Composition, Still } from "remotion";
import { FPS } from "../guion.ts";
import { ALTO, ANCHO } from "../tema.ts";
import { DURACION } from "./guion.ts";
import { VideoCotizacion } from "./VideoCotizacion.tsx";

/** Video e imágenes de la lección "cotizacion". Raiz.tsx lo registra una sola vez. */
export const RegistroCotizacion: React.FC = () => (
  <>
    <Composition
      id="VideoCotizacion"
      component={VideoCotizacion}
      width={ANCHO}
      height={ALTO}
      fps={FPS}
      durationInFrames={DURACION * FPS}
    />
    <Still
      id="PortadaCotizacion"
      component={VideoCotizacion}
      defaultProps={{ segundo: 3 }}
      width={ANCHO}
      height={ALTO}
    />
  </>
);
