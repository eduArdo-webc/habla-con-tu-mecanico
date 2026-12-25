import { Still } from "remotion";
import { ALTO, ANCHO } from "../tema.ts";
import { MuestraServicio } from "./MuestraServicio.tsx";

/** Video e imágenes de la lección "servicio". Raiz.tsx lo registra una sola vez. */
export const RegistroServicio: React.FC = () => (
  <Still id="MuestraServicio" component={MuestraServicio} width={ANCHO} height={ALTO} />
);
