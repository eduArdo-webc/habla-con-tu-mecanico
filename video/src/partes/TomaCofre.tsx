import { Carro } from "../carro/Carro.tsx";
import { CABLE_ALTERNADOR, CABLE_ARRANQUE } from "../carro/chasis.ts";
import { FichasEnergia } from "../carro/Fichas.tsx";
import { caminoPor, CAMINOS_FAROS } from "../carro/flujo.ts";
import { avance } from "../guion.ts";
import type { Sombra } from "../luces.ts";
import { Fundido, Toma } from "../Toma.tsx";
import { BaseCarro } from "./BaseCarro.tsx";
import { Faros } from "./Faros.tsx";
import { estadoCofre, MIDE } from "./guion.ts";
import { Multimetro } from "./Multimetro.tsx";
import { NADA_TAPA } from "./TomaCarro.tsx";

const SOMBRA: Sombra = { centro: [13, 4, 0], radio: 16 };
const AL_ARRANQUE = caminoPor(CABLE_ARRANQUE);
const A_LA_BATERIA = caminoPor(CABLE_ALTERNADOR);

/** Toma 3: con el cofre abierto se ve cómo trabajan la batería y el alternador. */
export const TomaCofre: React.FC<{ s: number }> = ({ s }) => {
  const e = estadoCofre(s);
  return (
    <Toma vista={e.vista} sombra={SOMBRA}>
      <BaseCarro hasta={24.5} />
      <Carro
        abierto
        encendidos={e.encendidos}
        presencia={{ enfriamiento: 0.4 }}
        tapa={NADA_TAPA}
        marcha={e.marcha}
      >
        <FichasEnergia camino={AL_ARRANQUE} {...e.arranque} />
        <FichasEnergia camino={A_LA_BATERIA} {...e.carga} />
        {CAMINOS_FAROS.map((camino, i) => (
          <FichasEnergia key={i} camino={camino} {...e.gasto} />
        ))}
        <Faros cuanto={e.faros} />
      </Carro>
      <Fundido cuanto={e.multimetro}>
        <Multimetro
          bateria={avance(s, MIDE.bateria)}
          alternador={avance(s, MIDE.alternador)}
          lectura={e.aguja}
        />
      </Fundido>
    </Toma>
  );
};
