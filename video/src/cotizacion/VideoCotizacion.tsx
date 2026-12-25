import { Pelicula, type Escena } from "../objetos/pelicula.tsx";
import { ESCENAS, LETREROS } from "./guion.ts";
import { TomaHoja } from "./TomaHoja.tsx";
import { EtiquetasJuntas, TomaCobros, TomaEscrito, TomaJuntas, TomaVarios } from "./TomasTrato.tsx";

const LISTA: Escena[] = [
  { desde: ESCENAS.hoja, Piezas: TomaHoja },
  { desde: ESCENAS.juntas, Piezas: TomaJuntas, Encima: EtiquetasJuntas },
  { desde: ESCENAS.cobros, entra: 0.75, Piezas: TomaCobros },
  { desde: ESCENAS.varios, sale: 0.75, Piezas: TomaVarios },
  { desde: ESCENAS.escrito, Piezas: TomaEscrito },
];

/** Video de la lección de cotización: 52 segundos, sin sonido. */
export const VideoCotizacion: React.FC<{ segundo?: number }> = ({ segundo }) => (
  <Pelicula escenas={LISTA} letreros={LETREROS} segundo={segundo} />
);
