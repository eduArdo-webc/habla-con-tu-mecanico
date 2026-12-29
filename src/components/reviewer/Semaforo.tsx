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

const CAJAS: Record<TrafficLightStatus, string> = {
  green: "border-bien-borde bg-bien-suave",
  yellow: "border-cuidado-borde bg-cuidado-suave",
  red: "border-peligro-borde bg-peligro-suave",
};

/** Se entiende por color, posición, ícono y texto. Las luces no se leen: el texto manda. */
export function Semaforo({ color, frase }: { color: TrafficLightStatus; frase?: string }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-[16px] rounded-panel border-[1.5px] p-[20px] text-tinta md:gap-[24px] md:p-[28px] ${CAJAS[color]}`}
    >
      <div className="grid shrink-0 gap-[7px] rounded-[14px] bg-tinta p-[8px]" aria-hidden="true">
        {LUCES.map(({ color: luz, icono: Icono, encendida }) => (
          <span key={luz} className="h-[44px] w-[44px] rounded-full bg-[#3A5059]">
            {luz === color && (
              <span
                className={`grid h-full w-full animate-encender place-items-center rounded-full ${encendida}`}
              >
                <Icono className="h-[26px] w-[26px]" strokeWidth={2.6} />
              </span>
            )}
          </span>
        ))}
      </div>
      {/* Con el texto agrandado baja de las luces; el vw evita que se corten las palabras */}
      <div className="min-w-0 flex-1 basis-[9.5rem] [overflow-wrap:anywhere]">
        <p className="text-[min(1.75rem,13vw)] font-bold leading-[1.2] md:text-[2.125rem]">
          {TITULOS_SEMAFORO[color]}
        </p>
        {frase && <p className="mt-1 text-cuerpo first-letter:uppercase">{frase}</p>}
      </div>
    </div>
  );
}
