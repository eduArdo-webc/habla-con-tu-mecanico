import { Lightbulb } from "lucide-react";
import type { LessonSection, RealWorldExample } from "@/types/course";
import { Ficha } from "@/components/ui/Ficha";

/** Secciones de explicación sencilla */
export function SeccionesLeccion({ sections }: { sections: LessonSection[] }) {
  return (
    <div className="min-w-0 max-w-[640px] space-y-9 md:space-y-[52px]">
      {sections.map((section) => (
        <section key={section.heading}>
          <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
            {section.heading}
          </h2>

          <div className="mt-3 max-w-[62ch] space-y-3 text-cuerpo">
            {section.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          {section.bullets && section.bullets.length > 0 && (
            <ul className="mt-3 max-w-[62ch] divide-y divide-borde text-cuerpo">
              {section.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3 py-3">
                  <span
                    className="mt-[0.62em] h-[7px] w-[7px] shrink-0 rounded-[2px] bg-principal"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {section.tip && (
            <div className="mt-4 flex flex-wrap items-start gap-3 rounded-panel bg-suave p-4 text-cuerpo md:p-6">
              <Ficha icono={Lightbulb} tono="adorno" chica />
              <p className="min-w-0 flex-1 basis-36">
                <strong className="font-bold">Tip para el taller: </strong>
                {section.tip}
              </p>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

/** Ejemplo ilustrativo: los casos no son de personas reales */
export function EjemploLeccion({ example }: { example: RealWorldExample }) {
  return (
    <section className="min-w-0 max-w-[640px] rounded-panel bg-suave p-4 md:p-6">
      <p className="text-apoyo font-semibold text-tinta-suave">Ejemplo para entenderlo</p>
      <h2 className="mt-1 text-seccion text-principal-fuerte md:text-seccion-ancha">
        {example.title}
      </h2>
      <div className="mt-3 space-y-3 text-cuerpo">
        <p>
          <strong className="font-bold">La situación: </strong>
          {example.situation}
        </p>
        <p>
          <strong className="font-bold">Qué pasó realmente: </strong>
          {example.whatHappened}
        </p>
      </div>
      <div className="mt-4 flex items-start gap-2 text-cuerpo font-semibold">
        <Lightbulb className="mt-[0.1875rem] h-5 w-5 shrink-0 text-principal" aria-hidden="true" />
        <p className="min-w-0">Moraleja práctica: {example.keyTakeaway}</p>
      </div>
      <p className="mt-4 text-apoyo text-tinta-suave">
        Caso y precios ilustrativos. Los precios cambian según el carro, la ciudad y el taller.
      </p>
    </section>
  );
}
