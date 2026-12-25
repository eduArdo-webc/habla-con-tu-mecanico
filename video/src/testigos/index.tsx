import { Still } from "remotion";
import { ALTO, ANCHO } from "../tema.ts";
import { MuestraTestigos } from "./MuestraTestigos.tsx";

/** Video e imágenes de la lección "testigos". Raiz.tsx lo registra una sola vez. */
export const RegistroTestigos: React.FC = () => (
  <Still id="MuestraTestigos" component={MuestraTestigos} width={ANCHO} height={ALTO} />
);
