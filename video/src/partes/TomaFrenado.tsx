import { mezclarVistas, VISTA_FRENO } from "../camara.ts";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Caliper } from "../frenos/Caliper.tsx";
import { Disco } from "../frenos/Disco.tsx";
import { lugares } from "../frenos/medidas.ts";
import { Pedal } from "../frenos/Pedal.tsx";
import { Soporte } from "../frenos/Soporte.tsx";
import { avance } from "../guion.ts";
import { BASE_PEDAL, LUGAR_PEDAL } from "../lugares.ts";
import { Toma } from "../Toma.tsx";
import { estadoFrenado } from "./guion.ts";

/** Toma 2: el freno de la otra lección. Se pisa el pedal y las balatas aprietan el disco. */
export const TomaFrenado: React.FC<{ s: number }> = ({ s }) => {
  const e = estadoFrenado(s);
  const l = lugares(e.interior, e.exterior);
  const vista = mezclarVistas(
    VISTA_FRENO,
    { ...VISTA_FRENO, azimut: VISTA_FRENO.azimut + 3 },
    avance(s, [25.6, 30.6])
  );
  return (
    <Toma vista={vista}>
      <Piso />
      <Base centro={[-0.16, 0.2]} medida={[1.9, 2.5]} />
      <Soporte corte={1} />
      <Disco giro={e.giro} />
      <Balata lado="interior" distancia={l.pastaInterior} />
      <Balata lado="exterior" distancia={l.pastaExterior} />
      <Caliper corte={1} corrimiento={l.cuerpo} piston={l.respaldoInterior} />
      <Base {...BASE_PEDAL} />
      <group position={LUGAR_PEDAL}>
        <Pedal avance={e.pedal} />
      </group>
    </Toma>
  );
};
