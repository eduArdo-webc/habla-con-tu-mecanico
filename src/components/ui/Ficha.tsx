import type { LucideIcon } from "lucide-react";

const TONOS = {
  adorno: "bg-acento text-principal-fuerte",
  /** "Aquí vas": siempre con texto o etiqueta al lado. */
  actual: "bg-principal text-white",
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
      className={`grid shrink-0 place-items-center rounded-[0.625rem] ${
        chica ? "h-9 w-9" : "h-11 w-11"
      } ${TONOS[tono]}`}
    >
      <Icono className={chica ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
    </span>
  );
}
