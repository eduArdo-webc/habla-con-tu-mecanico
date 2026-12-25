import { Still } from "remotion";
import { ALTO, ANCHO } from "../tema.ts";
import { MuestraPartes } from "./MuestraPartes.tsx";
import { PiezasCarro, VISTAS_PIEZAS } from "./PiezasCarro.tsx";

/** Video e imágenes de la lección "partes". Raiz.tsx lo registra una sola vez. */
export const RegistroPartes: React.FC = () => (
  <>
    <Still id="MuestraPartes" component={MuestraPartes} width={ANCHO} height={ALTO} />
    {VISTAS_PIEZAS.map((_, i) => (
      <Still
        key={i}
        id={`PiezasCarro${i + 1}`}
        component={PiezasCarro}
        width={ANCHO}
        height={ALTO}
        defaultProps={{ numero: i }}
      />
    ))}
  </>
);
