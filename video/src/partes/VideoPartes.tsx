import { avance } from "../guion.ts";
import { Pelicula, type Escena } from "../objetos/pelicula.tsx";
import { Velo } from "../objetos/Velo.tsx";
import { EtiquetasCofre } from "./Etiquetas.tsx";
import { CAMBIO, TITULOS, TOMAS } from "./guion.ts";
import { TomaCarro } from "./TomaCarro.tsx";
import { TomaCofre } from "./TomaCofre.tsx";
import { TomaFrenado } from "./TomaFrenado.tsx";

// Cuando la cámara se acerca, el carro llega hasta atrás del título
const SobreCarro: React.FC<{ s: number }> = ({ s }) => <Velo opacidad={avance(s, [8.6, 9.5])} />;
const SobreCofre: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Velo opacidad={1} />
    <EtiquetasCofre s={s} />
  </>
);

const cambio = { sale: CAMBIO, entra: CAMBIO };
const ESCENAS: Escena[] = [
  { desde: TOMAS.carro, Piezas: TomaCarro, Encima: SobreCarro },
  { desde: TOMAS.frenos, ...cambio, Piezas: TomaFrenado },
  { desde: TOMAS.cofre, ...cambio, Piezas: TomaCofre, Encima: SobreCofre },
];

/** Video de la lección "Las partes de tu carro": 54 segundos, sin sonido. */
export const VideoPartes: React.FC<{ segundo?: number }> = ({ segundo }) => (
  <Pelicula escenas={ESCENAS} letreros={TITULOS} segundo={segundo} />
);
