import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

/** Límite de consultas, verificación, conexión o falla de la IA. En amarillo: no es un peligro. */
export function AvisoServicio({
  children,
  anuncia = true,
}: {
  children: ReactNode;
  /** Falso si ya va dentro de una zona que lo anuncia. */
  anuncia?: boolean;
}) {
  return (
    <div
      role={anuncia ? "alert" : undefined}
      className="flex flex-wrap items-start gap-x-3 gap-y-2 rounded-control border-[1.5px] border-cuidado-borde bg-cuidado-suave px-3.5 py-3 text-cuerpo text-tinta"
    >
      <CircleAlert className="h-7 w-7 shrink-0 text-cuidado-fuerte" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-36 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}
