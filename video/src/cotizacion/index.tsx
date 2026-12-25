import { Still } from "remotion";
import { ALTO, ANCHO } from "../tema.ts";
import { MuestraCotizacion } from "./MuestraCotizacion.tsx";

/** Video e imágenes de la lección "cotizacion". Raiz.tsx lo registra una sola vez. */
export const RegistroCotizacion: React.FC = () => (
  <Still id="MuestraCotizacion" component={MuestraCotizacion} width={ANCHO} height={ALTO} />
);
