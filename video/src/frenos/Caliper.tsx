import { useMemo } from "react";
import { BackSide } from "three";
import { COLOR } from "../tema.ts";
import { Destapar } from "./Destapar.tsx";
import { unir } from "./formas.ts";
import {
  geometriaPiston,
  paredDelBarreno,
  partesCuerpo,
  partesLiquido,
  tapaDelCorte,
} from "./geometrias.ts";
import { CALIPER, PISTON } from "./medidas.ts";
import { Pieza } from "./Pieza.tsx";

type Props = {
  /** Cuánto se recorre el cuerpo a lo largo del eje. */
  corrimiento: number;
  /** Distancia del centro del disco a la cara del pistón. */
  piston: number;
  /** 0: pieza entera. 1: sin la mitad de arriba, para ver el pistón y las balatas. */
  corte?: number;
};

/** Cáliper flotante: un solo pistón, del lado del carro. Nunca gira. */
export const Caliper: React.FC<Props> = ({ corrimiento, piston, corte = 0 }) => {
  const abajo = useMemo(() => unir(...partesCuerpo(-1)), []);
  const arriba = useMemo(() => unir(...partesCuerpo(1)), []);
  const tapa = useMemo(tapaDelCorte, []);
  const barreno = useMemo(paredDelBarreno, []);
  const liquido = useMemo(() => unir(...partesLiquido()), []);
  const vastago = useMemo(geometriaPiston, []);
  // Empieza un poco debajo de la tapa del corte para que no quede una rendija
  const fondo = CALIPER.barreno.desde + corrimiento - 0.01;
  const espalda = -piston - PISTON.largo;
  return (
    <>
      <group position-x={corrimiento}>
        <Pieza geometry={abajo} color={COLOR.principal} />
        <Destapar corte={corte}>
          <Pieza geometry={arriba} color={COLOR.principal} />
        </Destapar>
        {corte > 0 ? (
          <>
            <Pieza geometry={tapa} color={COLOR.corte} />
            <mesh geometry={barreno} receiveShadow>
              <meshStandardMaterial color={COLOR.principal} roughness={0.62} side={BackSide} />
            </mesh>
          </>
        ) : null}
      </group>
      {corte > 0 ? (
        <Pieza
          geometry={liquido}
          color={COLOR.liquido}
          position={[fondo, -0.004, 0]}
          scale-x={espalda - fondo}
        />
      ) : null}
      <Pieza geometry={vastago} color={COLOR.piston} aspereza={0.45} position-x={-piston} />
    </>
  );
};
