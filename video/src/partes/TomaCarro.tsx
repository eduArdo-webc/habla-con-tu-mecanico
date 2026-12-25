import { Carro, type NombreSistema } from "../carro/Carro.tsx";
import { FichasAgua, FichasEnergia } from "../carro/Fichas.tsx";
import { CAMINOS_FAROS } from "../carro/flujo.ts";
import { LUGAR_MOTOR, RUEDA } from "../carro/medidas.ts";
import { Sistema } from "../carro/Pintura.tsx";
import { bocasAgua } from "../carro/trozos.ts";
import type { Sombra } from "../luces.ts";
import { Toma } from "../Toma.tsx";
import { BaseCarro } from "./BaseCarro.tsx";
import { Faros } from "./Faros.tsx";
import { estadoCarro } from "./guion.ts";

export const SOMBRA_CARRO: Sombra = { centro: [1, 4, 0], radio: 22 };

/** Lo encendido se ve completo a través de los sistemas que tenga enfrente. */
export const NADA_TAPA: Partial<Record<NombreSistema, number>> = {
  motor: 0,
  caja: 0,
  enfriamiento: 0,
  cables: 0,
  bateria: 0,
  arranque: 0,
};

/** Toma 1: el carro completo, sistema por sistema. */
export const TomaCarro: React.FC<{ s: number }> = ({ s }) => {
  const e = estadoCarro(s);
  // Al pasar el tope, el carro se inclina apenas sobre las llantas de atrás
  const inclina = Math.asin(e.alza / (RUEDA.adelante - RUEDA.atras));
  return (
    <Toma vista={e.vista} sombra={SOMBRA_CARRO}>
      <BaseCarro hasta={e.baseHasta} rodado={e.rodado} tope={e.tope} seVeTope={e.seVeTope} />
      <group position={[RUEDA.atras, RUEDA.altura, 0]} rotation-z={inclina}>
        <group position={[-RUEDA.atras, -RUEDA.altura, 0]}>
          <Carro
            encendidos={e.encendidos}
            presencia={e.presencia}
            tapa={{ ...NADA_TAPA, alternador: e.tapaAlternador, flechas: 1 - e.suspension }}
            faros={1 - e.suspension}
            llantas={e.suspension}
            rines={e.rines}
            pintura={e.pintura}
            marcha={e.marcha}
          >
            {/* Se ve a qué parte del motor llega cada manguera */}
            <group position={LUGAR_MOTOR}>
              <Sistema trozos={bocasAgua()} encendido={e.encendidos.enfriamiento} presencia={0} />
            </group>
            <FichasAgua {...e.agua} />
            {CAMINOS_FAROS.map((camino, i) => (
              <FichasEnergia key={i} camino={camino} {...e.energia} />
            ))}
            <Faros cuanto={e.faros} />
          </Carro>
        </group>
      </group>
    </Toma>
  );
};
