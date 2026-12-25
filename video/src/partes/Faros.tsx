import { COLOR } from "../tema.ts";
import { FAROS as LUGAR } from "../carro/chasis.ts";
import { capsula } from "../carro/piezas.ts";
import { lista, LosDosLados, NATURAL, Pintado } from "../carro/Pintura.tsx";

const rayo = lista(() => [["detalle", [capsula(0.13, 1.3).translate(0.65, 0, 0)]]]);
const PALETA = { ...NATURAL, detalle: COLOR.liquido };
/** Separación del foco y ángulos de los tres rayos de cada faro. */
const DESDE = 2.1;
const ANGULOS = [-0.42, 0, 0.42];

/** Tres rayitas delante de cada foco: la luz está prendida. */
export const Faros: React.FC<{ cuanto: number }> = ({ cuanto }) =>
  cuanto > 0.02 ? (
    <LosDosLados>
      {ANGULOS.map((angulo) => (
        <group key={angulo} position={LUGAR} rotation-y={-0.35 - angulo}>
          <group position-x={DESDE} scale={[cuanto, Math.sqrt(cuanto), Math.sqrt(cuanto)]}>
            <Pintado trozos={rayo()} paleta={PALETA} mascara="pone" />
          </group>
        </group>
      ))}
    </LosDosLados>
  ) : null;
