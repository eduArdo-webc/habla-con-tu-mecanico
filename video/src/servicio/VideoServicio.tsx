import { Pelicula, type Escena } from "../objetos/pelicula.tsx";
import { TITULOS, TOMAS } from "./guion.ts";
import { TomaCabina } from "./TomaCabina.tsx";
import { TomaManual } from "./TomaManual.tsx";
import { EtiquetasMotor, TomaMotor } from "./TomaMotor.tsx";
import { TomaAditivos, TomaMenor } from "./TomasBotes.tsx";
import { TomaAire, TomaBujia } from "./TomasMotor.tsx";
import { Velo } from "../objetos/Velo.tsx";

const VeloFijo = () => <Velo opacidad={1} />;

const ESCENAS: Escena[] = [
  { desde: TOMAS.motor, Piezas: TomaMotor, Encima: EtiquetasMotor },
  { desde: TOMAS.menor, Piezas: TomaMenor },
  { desde: TOMAS.aire, Piezas: TomaAire, Encima: VeloFijo },
  { desde: TOMAS.cabina, Piezas: TomaCabina, Encima: VeloFijo },
  { desde: TOMAS.bujia, Piezas: TomaBujia },
  { desde: TOMAS.aditivos, Piezas: TomaAditivos },
  { desde: TOMAS.manual, Piezas: TomaManual },
];

/** Video de la lección "Servicio y afinación": 50 segundos, sin sonido. */
export const VideoServicio: React.FC<{ segundo?: number }> = ({ segundo }) => (
  <Pelicula escenas={ESCENAS} letreros={TITULOS} segundo={segundo} />
);
