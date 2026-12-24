import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

const TONOS = {
  bien: "bg-bien-suave text-bien-fuerte",
  neutra: "bg-suave text-tinta",
  actual: "bg-principal-fuerte text-white",
  cuidado: "bg-cuidado-suave text-cuidado-fuerte",
};

export function EtiquetaEstado({
  tono,
  icono: Icono,
  children,
}: {
  tono: keyof typeof TONOS;
  icono?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-etiqueta px-2.5 py-1 text-apoyo font-semibold ${TONOS[tono]}`}
    >
      {Icono && (
        <Icono
          className={`h-4 w-4 shrink-0 ${tono === "actual" ? "text-acento" : ""}`}
          aria-hidden="true"
        />
      )}
      <span className="min-w-0">{children}</span>
    </span>
  );
}
