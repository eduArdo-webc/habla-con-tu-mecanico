import { Still } from "remotion";
import { ALTO, ANCHO } from "../tema.ts";
import { MuestraDerechos } from "./MuestraDerechos.tsx";

/** Video e imágenes de la lección "derechos". Raiz.tsx lo registra una sola vez. */
export const RegistroDerechos: React.FC = () => (
  <Still id="MuestraDerechos" component={MuestraDerechos} width={ANCHO} height={ALTO} />
);
