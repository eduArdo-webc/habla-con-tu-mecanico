import { enPantalla, type Vista } from "../camara.ts";
import { Balata } from "../frenos/Balata.tsx";
import { Base, Piso } from "../frenos/Base.tsx";
import { Cuna } from "../frenos/Exhibidores.tsx";
import { BALATA } from "../frenos/medidas.ts";
import { ETIQUETAS, parteDeToma, PASTA_GASTADA, TOMAS } from "../guion.ts";
import { Etiqueta, visible } from "../Rotulos.tsx";
import { Toma } from "../Toma.tsx";

const VISTA: Vista = {
  objetivo: [0, -0.1, 0],
  azimut: 87,
  elevacion: 14,
  distancia: 30,
  zoom: 5.1,
  dx: 112,
  dy: -57,
};
const LUGARES = [-0.42, 0.42] as const;
const CUBIERTA = -0.96;

/** Las dos balatas paradas, con la pasta hacia la cámara. */
export const TomaPastas: React.FC<{ s: number }> = ({ s }) => (
  <Toma
    {...parteDeToma(s, TOMAS.pastas, TOMAS.rectificado)}
    vista={VISTA}
    sombra={{ centro: [0, -0.5, 0], radio: 2.2 }}
  >
    <Piso arriba={CUBIERTA} />
    <Base centro={[0, 0]} medida={[1.6, 1.1]} arriba={CUBIERTA} />
    {[BALATA.pasta, PASTA_GASTADA].map((pasta, i) => (
      <group key={pasta} position-x={LUGARES[i]}>
        <Cuna para="balata" />
        <group position-z={-1.175}>
          <Balata lado="interior" distancia={-0.08} pasta={pasta} />
        </group>
      </group>
    ))}
  </Toma>
);

export const EtiquetasPastas: React.FC<{ s: number }> = ({ s }) => {
  const opacidad = visible(s, ETIQUETAS.pastas);
  if (opacidad === 0) return null;
  // La cara de cada balata, para no tapar el grosor de la pasta
  const [nueva, gastada] = LUGARES.map((x) => enPantalla(VISTA, [x + 0.08, 0.25, 0.2]));
  const y = nueva[1] - 44;
  return (
    <>
      <Etiqueta
        texto="Nueva"
        opacidad={opacidad}
        x={nueva[0] + 70}
        y={y}
        ancho={232}
        salida={[nueva[0] + 75, nueva[1]]}
        llegadas={[nueva]}
      />
      <Etiqueta
        texto="Gastada"
        opacidad={opacidad}
        x={gastada[0] + 65}
        y={y}
        ancho={284}
        salida={[gastada[0] + 70, gastada[1]]}
        llegadas={[gastada]}
      />
    </>
  );
};
