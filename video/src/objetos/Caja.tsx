import { useMemo } from "react";
import { MathUtils } from "three";
import { unir } from "../frenos/formas.ts";
import { partesPlaca } from "../frenos/geometrias.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import {
  CARTON,
  geometriaFranja,
  geometriaSolapa,
  partesCaja,
  partesPastaVieja,
  VIEJA,
  type MedidaCaja,
} from "./cajas.ts";

/** Una solapa: su largo y cuánto se abre. 0° parada, 90° acostada hacia afuera, -90° cerrada. */
export type Solapa = { largo: number; abre: number };

type Props = {
  medida: MedidaCaja;
  color: string;
  /** Franja de color alrededor de la parte de abajo. */
  franja?: { alto: number; color: string };
  solapas?: Partial<Record<"frente" | "atras" | "izquierda" | "derecha", Solapa>>;
};

const VUELTA = { frente: 0, derecha: 90, atras: 180, izquierda: -90 } as const;

/** Caja de cartón con sus solapas. */
export const Caja: React.FC<Props> = ({ medida, color, franja, solapas = {} }) => {
  const [ancho, alto, fondo] = medida;
  const caja = useMemo(() => unir(...partesCaja([ancho, alto, fondo])), [ancho, alto, fondo]);
  return (
    <>
      <Pieza geometry={caja} color={color} aspereza={0.85} />
      {franja ? <Franja medida={medida} {...franja} /> : null}
      {(Object.keys(solapas) as (keyof typeof VUELTA)[]).map((lado) => {
        const solapa = solapas[lado];
        if (!solapa) return null;
        const deFrente = lado === "frente" || lado === "atras";
        return (
          <group key={lado} rotation-y={MathUtils.degToRad(VUELTA[lado])} position-y={alto - 0.01}>
            <group position-z={((deFrente ? fondo : ancho) - CARTON) / 2}>
              <group rotation-x={MathUtils.degToRad(solapa.abre)}>
                <CuerpoSolapa ancho={(deFrente ? ancho : fondo) - 0.03} {...solapa} color={color} />
              </group>
            </group>
          </group>
        );
      })}
    </>
  );
};

const Franja: React.FC<{ medida: MedidaCaja; alto: number; color: string }> = ({
  medida: [ancho, altoCaja, fondo],
  alto,
  color,
}) => {
  const forma = useMemo(
    () => geometriaFranja([ancho, altoCaja, fondo], alto),
    [ancho, altoCaja, fondo, alto]
  );
  return <Pieza geometry={forma} color={color} />;
};

const CuerpoSolapa: React.FC<{ ancho: number; largo: number; color: string }> = ({
  ancho,
  largo,
  color,
}) => {
  const forma = useMemo(() => geometriaSolapa(ancho, largo), [ancho, largo]);
  return <Pieza geometry={forma} color={color} aspereza={0.85} />;
};

/** Balata vieja: misma silueta que la nueva, pero sin casi pasta y con surcos. */
export const BalataVieja: React.FC = () => {
  const pasta = useMemo(() => unir(...partesPastaVieja()), []);
  const placa = useMemo(() => unir(...partesPlaca(VIEJA.pasta)), []);
  return (
    <>
      <Pieza geometry={pasta} color={COLOR.acento} aspereza={0.85} />
      <Pieza geometry={placa} color={COLOR.principalFuerte} />
    </>
  );
};
