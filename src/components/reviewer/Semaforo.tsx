import { Check, OctagonAlert, TriangleAlert } from "lucide-react";
import type { TrafficLightStatus } from "@/types/reviewer";

/** El título de cada color. La luz dibujada ocupa el lugar del emoji. */
export const TITULOS_SEMAFORO: Record<TrafficLightStatus, string> = {
  green: "Precio razonable",
  yellow: "Pide más información",
  red: "Señales claras de cobro excesivo",
};

/** De arriba hacia abajo, como en la calle. */
const LUCES = [
  { color: "red", icono: OctagonAlert, encendida: "bg-[#E5392F] text-white" },
  { color: "yellow", icono: TriangleAlert, encendida: "bg-[#F0B400] text-tinta" },
  { color: "green", icono: Check, encendida: "bg-[#1B8A43] text-white" },
] as const;

/** Se entiende por color, posición, ícono y texto. Las luces no se leen: el texto manda. */
export function Semaforo({ color, frase }: { color: TrafficLightStatus; frase?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-tinta">
      <div className="grid shrink-0 gap-[5px] rounded-control bg-tinta p-1.5" aria-hidden="true">
        {LUCES.map(({ color: luz, icono: Icono, encendida }) => (
          <span key={luz} className="h-7 w-7 rounded-full bg-[#4A3D59]">
            {luz === color && (
              <span
                className={`grid h-full w-full animate-encender place-items-center rounded-full ${encendida}`}
              >
                <Icono className="h-[1.1875rem] w-[1.1875rem]" strokeWidth={2.6} />
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">
        <p className="text-fila font-bold">{TITULOS_SEMAFORO[color]}</p>
        {frase && <p className="mt-1 text-cuerpo">{frase}</p>}
      </div>
    </div>
  );
}
