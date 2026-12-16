import { BookMarked, Info } from "lucide-react";
import type { GlossaryItem } from "@/types/course";

interface GlossaryListProps {
  items: GlossaryItem[];
}

export function GlossaryList({ items }: GlossaryListProps) {
  return (
    <section
      aria-labelledby="glosario-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
          <BookMarked className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="glosario-heading" className="text-lg font-bold text-slate-900">
            Glosario en español de México
          </h2>
          <p className="text-xs text-slate-500 sm:text-sm">
            Palabras que escucharás en el taller explicadas sin rodeos
          </p>
        </div>
      </div>

      <dl className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.term} className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <dt className="text-sm font-bold text-slate-900 sm:text-base">{item.term}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{item.definition}</dd>
            {item.avoidConfusionWith && (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                <span>{item.avoidConfusionWith}</span>
              </p>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
