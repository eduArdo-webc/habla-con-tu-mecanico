import { enPantalla, type Vista } from "../camara.ts";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Caliper } from "../frenos/Caliper.tsx";
import { Disco } from "../frenos/Disco.tsx";
import { Llanta, Tuercas } from "../frenos/Llanta.tsx";
import { BALATA, lugares, PEDAL } from "../frenos/medidas.ts";
import { Pedal } from "../frenos/Pedal.tsx";
import { Soporte } from "../frenos/Soporte.tsx";
import { estadoFreno, ETIQUETAS, parteDeToma, TOMAS } from "../guion.ts";
import { BASE_PEDAL, LUGAR_PEDAL } from "../lugares.ts";
import { Etiqueta, visible } from "../Rotulos.tsx";
import { Fundido, Toma } from "../Toma.tsx";

/** Tomas 1 a 4: la llanta sale, se pisa el pedal y la balata se va gastando. */
export const TomaFreno: React.FC<{ s: number; vista?: Vista }> = ({ s, vista }) => {
  const e = estadoFreno(s);
  const l = lugares(e.interior, e.exterior, e.pasta);
  return (
    <Toma {...parteDeToma(s, null, TOMAS.pastas)} vista={vista ?? e.vista} sombra={e.sombra}>
      <Piso arriba={e.base.arriba} />
      <Base {...e.base} />
      <Soporte corte={e.corte} />
      <Disco giro={e.giro} />
      <Balata lado="interior" distancia={l.pastaInterior} pasta={e.pasta} />
      <Balata lado="exterior" distancia={l.pastaExterior} pasta={e.pasta} />
      <Caliper corte={e.corte} corrimiento={l.cuerpo} piston={l.respaldoInterior} />
      <Fundido cuanto={e.llanta}>
        <Llanta giro={e.giro} salida={e.salida} />
        <Tuercas giro={e.giro} avances={e.tuercas} />
      </Fundido>
      <Fundido cuanto={e.conPedal}>
        <Base {...BASE_PEDAL} />
        <group position={LUGAR_PEDAL}>
          <Pedal avance={e.pedal} />
        </group>
      </Fundido>
    </Toma>
  );
};

/** Punto de una balata a donde llega su línea: la punta de arriba, para no tapar el apretón. */
const cantoDeBalata = (vista: Vista, x: number) => {
  const angulo = 0.45;
  const radio = BALATA.radioPasta[1];
  return enPantalla(vista, [x, radio * Math.sin(angulo), radio * Math.cos(angulo)]);
};

/** Punto en la orilla de arriba de la zapata del pedal, que se mueve con ella. */
const puntoDelPedal = (vista: Vista, avance: number) => {
  const giro = -avance * PEDAL.recorrido;
  const x = PEDAL.punta[0] - 0.03;
  const y = PEDAL.punta[1] + 0.17;
  return enPantalla(vista, [
    LUGAR_PEDAL[0] + x * Math.cos(giro) - y * Math.sin(giro),
    PEDAL.altura + x * Math.sin(giro) + y * Math.cos(giro),
    LUGAR_PEDAL[2] - 0.22,
  ]);
};

export const EtiquetasFreno: React.FC<{ s: number }> = ({ s }) => {
  const freno = visible(s, ETIQUETAS.freno);
  const pedal = visible(s, ETIQUETAS.pedal);
  if (freno === 0) return null;
  const { vista, interior, exterior, pedal: pisado, pasta } = estadoFreno(s);
  const { pastaInterior, pastaExterior } = lugares(interior, exterior, pasta);
  return (
    <>
      <Etiqueta
        texto="Balatas"
        opacidad={freno}
        x={64}
        y={330}
        ancho={280}
        salida={[230, 400]}
        llegadas={[
          cantoDeBalata(vista, -pastaInterior - pasta / 2),
          cantoDeBalata(vista, pastaExterior + pasta / 2),
        ]}
      />
      <Etiqueta
        texto="Disco"
        opacidad={freno}
        x={792}
        y={330}
        ancho={224}
        salida={[800, 374]}
        llegadas={[enPantalla(vista, [0.125, 0.95, -0.7])]}
      />
      <Etiqueta
        texto="Pedal"
        opacidad={pedal}
        x={792}
        y={500}
        ancho={224}
        salida={[990, 560]}
        llegadas={[puntoDelPedal(vista, pisado)]}
      />
    </>
  );
};
