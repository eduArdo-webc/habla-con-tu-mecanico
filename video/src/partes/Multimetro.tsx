import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { lista, NATURAL, Pintado } from "../carro/Pintura.tsx";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import * as m from "./multimetro.ts";

const cuerpo = lista(() => [
  ["tapa", m.partesCuerpo()],
  ["detalle", m.partesFunda(), m.partesMarca()],
  ["cuerpo", m.partesCaratula()],
  ["hule", m.partesPerilla(), m.partesEscala(), m.partesEnchufes()],
]);
const aguja = lista(() => [["detalle", m.partesAguja()]]);
const metal = lista(() => [["cuerpo", m.partesMetalPunta()]]);
const mango = lista(() => [["detalle", m.partesMango()]]);
const AGUJA = { ...NATURAL, detalle: COLOR.liquido };
/** El cable del negativo es negro y el del positivo, morado: aquí el rojo es solo para avisos. */
const COLORES = [COLOR.tinta, COLOR.liquido];
const Y = new Vector3(0, 1, 0);

type Props = {
  /** Cuánto se han acercado las puntas a la batería y luego al alternador. */
  bateria: number;
  alternador: number;
  /** Lo que marca la aguja, de 0 a 1. */
  lectura: number;
};

const Cable: React.FC<{ i: 0 | 1; punta: ReturnType<typeof m.puntas>[number] }> = ({
  i,
  punta,
}) => {
  const clave = m.caminoCable(i, punta);
  const forma = useMemo(
    () => unir(...m.geometriaCable(JSON.parse(JSON.stringify(clave)))),
    [JSON.stringify(clave)]
  );
  return <Pieza geometry={forma} color={COLORES[i]} aspereza={0.7} />;
};

/** Multímetro con sus dos puntas de prueba. */
export const Multimetro: React.FC<Props> = ({ bateria, alternador, lectura }) => (
  <>
    <group
      position={m.LUGAR.en}
      rotation={[m.LUGAR.recarga, m.LUGAR.giro, 0, "YXZ"]}
      scale={m.LUGAR.escala}
    >
      <Pintado trozos={cuerpo()} />
      <group position-y={m.AGUJA.y} rotation-z={m.AGUJA.abre * (1 - 2 * lectura)}>
        <Pintado trozos={aguja()} paleta={AGUJA} />
      </group>
    </group>
    {m.puntas(bateria, alternador).map((punta, i) => (
      <group key={i}>
        <group
          position={punta.en}
          quaternion={new Quaternion().setFromUnitVectors(Y, punta.mango)}
          scale={m.ESCALA_PUNTA}
        >
          <Pintado trozos={metal()} />
          <Pintado trozos={mango()} paleta={{ ...NATURAL, detalle: COLORES[i] }} />
        </group>
        <Cable i={i as 0 | 1} punta={punta} />
      </group>
    ))}
  </>
);
