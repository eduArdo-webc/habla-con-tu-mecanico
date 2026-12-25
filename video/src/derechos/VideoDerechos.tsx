import { Pelicula, type Escena } from "../objetos/pelicula.tsx";
import { ESCENAS, LETREROS } from "./guion.ts";
import { EtiquetasPiezas, TomaPiezas } from "./TomaPiezas.tsx";
import { TomaGarantia, TomaMostrador, TomaPapeles } from "./TomasPapeles.tsx";
import { MarcaFalla, TomaAviso, TomaElevador, TomaFotos, TomaOrden } from "./TomasTaller.tsx";

const LISTA: Escena[] = [
  { desde: ESCENAS.fotos, Piezas: TomaFotos },
  { desde: ESCENAS.orden, Piezas: TomaOrden },
  { desde: ESCENAS.taller, Piezas: TomaElevador, Encima: MarcaFalla },
  { desde: ESCENAS.aviso, Piezas: TomaAviso },
  { desde: ESCENAS.piezas, Piezas: TomaPiezas, Encima: EtiquetasPiezas },
  { desde: ESCENAS.garantia, Piezas: TomaGarantia },
  { desde: ESCENAS.papeles, Piezas: TomaPapeles },
  { desde: ESCENAS.mostrador, Piezas: TomaMostrador },
];

/** Video de la lección de derechos: 53 segundos, sin sonido. */
export const VideoDerechos: React.FC<{ segundo?: number }> = ({ segundo }) => (
  <Pelicula escenas={LISTA} letreros={LETREROS} segundo={segundo} />
);
