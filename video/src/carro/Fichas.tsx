import { Quaternion, Vector3 } from "three";
import { COLOR } from "../tema.ts";
import { enCircuito, FICHAS_AGUA, geometriaFicha, type Camino } from "./flujo.ts";
import { NATURAL, Pintado, lista } from "./Pintura.tsx";

const PALETA = { ...NATURAL, detalle: COLOR.cal };
const deEnergia = lista(() => [["detalle", [geometriaFicha(0.2, 0.62)]]]);
const deAgua = lista(() => [["detalle", [geometriaFicha(0.33, 0.95)]]]);

const X = new Vector3(1, 0, 0);
const Ficha: React.FC<{
  donde: ReturnType<Camino["en"]>;
  tamano: number;
  trozos: ReturnType<typeof deAgua>;
}> = ({ donde, tamano, trozos }) =>
  tamano > 0.02 ? (
    <group
      position={donde.punto}
      quaternion={new Quaternion().setFromUnitVectors(X, donde.hacia)}
      scale={tamano}
    >
      <Pintado trozos={trozos} paleta={PALETA} mascara="pone" />
    </group>
  ) : null;

type Flujo = {
  /** De 0 (no hay) a 1 (tamaño completo). */
  cuanto: number;
  /** Cuánto han avanzado las fichas. */
  va: number;
};
const SEPARACION = 1.5;
const PUNTA = 0.5; // en las puntas del cable la ficha crece o se encoge

/** Fichas de energía que caminan por un cable. */
export const FichasEnergia: React.FC<Flujo & { camino: Camino }> = ({ cuanto, va, camino }) => {
  if (cuanto === 0) return null;
  const primera = va % SEPARACION;
  const cuantas = Math.ceil((camino.largo - primera) / SEPARACION);
  return Array.from({ length: cuantas }, (_, i) => {
    const d = primera + i * SEPARACION;
    const punta = Math.min(1, d / PUNTA, (camino.largo - d) / PUNTA);
    // La llave sigue a la ficha, no a su lugar en la fila
    return (
      <Ficha
        key={i - Math.floor(va / SEPARACION)}
        donde={camino.en(d)}
        tamano={cuanto * punta}
        trozos={deEnergia()}
      />
    );
  });
};

/** Anticongelante: da la vuelta por las dos mangueras y el radiador; adentro del motor no se ve. */
export const FichasAgua: React.FC<Flujo> = ({ cuanto, va }) =>
  cuanto > 0
    ? Array.from({ length: FICHAS_AGUA }, (_, i) =>
        enCircuito(i, va).map(({ cabe, ...donde }, k) => (
          <Ficha key={`${i}-${k}`} donde={donde} tamano={cuanto * cabe} trozos={deAgua()} />
        ))
      )
    : null;
