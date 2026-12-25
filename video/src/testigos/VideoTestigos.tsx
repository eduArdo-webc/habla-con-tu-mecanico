import { Pelicula, type Escena } from "../objetos/pelicula.tsx";
import { ESCENAS, LETREROS } from "./guion.ts";
import { TomaCarretera } from "./TomaCarretera.tsx";
import { MarcasTemperatura, TomaAceite, TomaFrenoDeMano, TomaTemperatura } from "./TomasAviso.tsx";
import { TomaEscaner, TomaFinal } from "./TomasEscaner.tsx";
import { TomaParpadeo, TomaTablero } from "./TomaTablero.tsx";

const LISTA: Escena[] = [
  { desde: ESCENAS.tablero, Piezas: TomaTablero },
  { desde: ESCENAS.carretera, sale: 0.9, entra: 0.5, Piezas: TomaCarretera },
  { desde: ESCENAS.temperatura, sale: 0.75, Piezas: TomaTemperatura, Encima: MarcasTemperatura },
  { desde: ESCENAS.aceite, Piezas: TomaAceite },
  { desde: ESCENAS.freno, sale: 0.65, Piezas: TomaFrenoDeMano },
  { desde: ESCENAS.escaner, Piezas: TomaEscaner },
  { desde: ESCENAS.parpadeo, sale: 0.75, entra: 1.2, Piezas: TomaParpadeo },
  { desde: ESCENAS.final, sale: 1.5, Piezas: TomaFinal },
];

/** Video de la lección de testigos: 52 segundos, sin sonido. */
export const VideoTestigos: React.FC<{ segundo?: number }> = ({ segundo }) => (
  <Pelicula escenas={LISTA} letreros={LETREROS} segundo={segundo} />
);
