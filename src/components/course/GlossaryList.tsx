import { BookMarked, Info } from "lucide-react";
import type { GlossaryItem } from "@/types/course";
import { Ficha } from "@/components/ui/Ficha";

interface GlossaryListProps {
  items: GlossaryItem[];
}

export function GlossaryList({ items }: GlossaryListProps) {
  return (
    // Se queda a la vista al bajar solo si la pantalla es alta y cabe entero
    <section
      aria-labelledby="glosario-heading"
      className="min-w-0 max-w-[640px] lg:col-start-2 lg:row-span-5 lg:row-start-2 lg:self-start lg:[@media(min-height:52.5rem)]:sticky lg:[@media(min-height:52.5rem)]:top-24"
    >
      <div className="flex flex-wrap items-start gap-3">
        <Ficha icono={BookMarked} tono="adorno" chica />
        <div className="min-w-0 flex-1 basis-36">
          <h2
            id="glosario-heading"
            className="text-seccion text-principal-fuerte md:text-seccion-ancha"
          >
            Glosario en español de México
          </h2>
          <p className="mt-1 text-apoyo text-tinta-suave">
            Palabras que escucharás en el taller explicadas sin rodeos
          </p>
        </div>
      </div>

      <dl className="mt-3 divide-y divide-borde">
        {items.map((item) => (
          <div key={item.term} className="py-3 last:pb-0">
            <dt className="text-cuerpo font-bold">{item.term}</dt>
            <dd className="mt-1 text-apoyo">{item.definition}</dd>
            {item.avoidConfusionWith && (
              <p className="mt-2 flex items-start gap-2 text-apoyo text-tinta-suave">
                <Info className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="min-w-0">{item.avoidConfusionWith}</span>
              </p>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
