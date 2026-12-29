import { Fragment } from "react";
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";

type Paso = { icono: LucideIcon; estado: "hecha" | "actual" | "pendiente" };

const CIRCULOS: Record<Paso["estado"], string> = {
  hecha:
    "h-[40px] w-[40px] border-2 border-principal bg-principal text-white md:h-[48px] md:w-[48px]",
  actual:
    "h-[52px] w-[52px] border-[3px] border-principal bg-superficie text-principal-fuerte md:h-[62px] md:w-[62px]",
  pendiente:
    "h-[40px] w-[40px] border-2 border-borde-fuerte bg-superficie text-tinta-suave md:h-[48px] md:w-[48px]",
};

/** Avance como camino de círculos. Mide en px para que quepa en el celular con el texto agrandado. */
export function Camino({ pasos, etiqueta }: { pasos: Paso[]; etiqueta: string }) {
  return (
    <div role="img" aria-label={etiqueta} className="flex items-center">
      {pasos.map(({ icono, estado }, i) => {
        const Icono = estado === "hecha" ? Check : icono;
        return (
          <Fragment key={i}>
            {i > 0 && (
              <span
                className={`h-[4px] min-w-0 flex-1 ${
                  pasos[i - 1].estado === "hecha" ? "bg-principal" : "bg-borde"
                }`}
              />
            )}
            <span className={`grid shrink-0 place-items-center rounded-full ${CIRCULOS[estado]}`}>
              <Icono
                className={estado === "actual" ? "h-[24px] w-[24px]" : "h-[20px] w-[20px]"}
                aria-hidden="true"
              />
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
