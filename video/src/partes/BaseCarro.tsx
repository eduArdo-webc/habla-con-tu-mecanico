import { lista, LosDosLados, NATURAL, Pintado } from "../carro/Pintura.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { COLOR } from "../tema.ts";
import { Fundido } from "../Toma.tsx";
import { BASE_CARRO, geometriaRayaPiso, LADO_RAYAS, partesTope, rayasPiso } from "./tope.ts";

const ESCALA = 4.6;
const tope = lista(() => [["detalle", partesTope()]]);
const raya = lista(() => [["detalle", [geometriaRayaPiso()]]]);
const RAYAS = { ...NATURAL, detalle: COLOR.liquido };

type Props = {
  /** Hasta dónde llega la base hacia adelante del carro. */
  hasta?: number;
  /** Lo que ha rodado el carro: las rayas y el tope se quedan atrás. */
  rodado?: number;
  tope?: number;
  seVeTope?: number;
};

/** La base de siempre, al tamaño del carro, con rayas de calle en las orillas. */
export const BaseCarro: React.FC<Props> = ({
  hasta = 18.8,
  rodado = 0,
  tope: lugar = 0,
  seVeTope = 0,
}) => {
  const { desde, ancho } = BASE_CARRO;
  return (
    <>
      <group scale={ESCALA}>
        <Piso arriba={0} />
        <Base
          centro={[(desde + hasta) / 2 / ESCALA, 0]}
          medida={[(hasta - desde) / ESCALA, ancho / ESCALA]}
          arriba={0}
        />
      </group>
      <LosDosLados>
        {rayasPiso(rodado, desde + 0.5, hasta - 0.5).map(({ clave, x, largo }) => (
          <group key={clave} position={[x, 0, LADO_RAYAS]} scale-x={largo}>
            <Pintado trozos={raya()} paleta={RAYAS} />
          </group>
        ))}
      </LosDosLados>
      <Fundido cuanto={seVeTope}>
        <group position-x={lugar}>
          <Pintado trozos={tope()} />
        </group>
      </Fundido>
    </>
  );
};
