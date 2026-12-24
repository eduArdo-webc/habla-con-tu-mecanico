import type { LucideIcon } from "lucide-react";

const TONOS = {
  adorno: "bg-acento text-principal-fuerte",
  /** "Aquí vas": siempre con texto o etiqueta al lado. */
  actual: "bg-principal-fuerte text-acento",
  hecha: "border-2 border-bien bg-bien-suave text-bien",
};

export function Ficha({
  icono: Icono,
  tono,
  chica = false,
}: {
  icono: LucideIcon;
  tono: keyof typeof TONOS;
  chica?: boolean;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-control ${
        chica ? "h-9 w-9" : "h-12 w-12"
      } ${TONOS[tono]}`}
    >
      <Icono className={chica ? "h-5 w-5" : "h-[1.625rem] w-[1.625rem]"} aria-hidden="true" />
    </span>
  );
}
