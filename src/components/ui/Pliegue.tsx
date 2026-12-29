import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { Ficha } from "@/components/ui/Ficha";

/** Sección que se abre y se cierra. Entre dos pliegues seguidos se dibuja una línea. */
export function Pliegue({
  icono,
  titulo,
  abierto = false,
  children,
}: {
  icono: LucideIcon;
  titulo: string;
  /** Si empieza abierto. */
  abierto?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={abierto} className="group min-w-0 border-borde [details+&]:border-t">
      <summary className="flex min-h-[60px] cursor-pointer list-none flex-wrap items-center gap-x-3.5 gap-y-1 rounded-control py-2 [&::-webkit-details-marker]:hidden">
        <Ficha icono={icono} tono="adorno" />
        {/* Con el texto muy agrandado, el título baja completo a su propio renglón */}
        <h3 className="flex min-w-0 flex-1 basis-36 items-center gap-3.5 text-fila font-bold text-principal-fuerte">
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{titulo}</span>
          <ChevronDown
            className="h-5 w-5 shrink-0 text-principal group-open:rotate-180 motion-safe:transition-transform"
            aria-hidden="true"
          />
        </h3>
      </summary>
      <div className="pb-[1.125rem] pt-0.5">{children}</div>
    </details>
  );
}
