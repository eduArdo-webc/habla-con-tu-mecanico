import type { LessonSection, RealWorldExample } from "@/types/course";

/** Secciones de explicación sencilla */
export function SeccionesLeccion({ sections }: { sections: LessonSection[] }) {
  return (
    <div className="min-w-0 max-w-[640px] space-y-9 md:space-y-12">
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
            <p className="mt-4 rounded-panel bg-arena px-[1.125rem] py-5 text-cuerpo md:px-7 md:py-6">
              <strong className="font-bold">Tip para el taller: </strong>
              {section.tip}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

/** Ejemplo ilustrativo: los casos no son de personas reales */
export function EjemploLeccion({ example }: { example: RealWorldExample }) {
  return (
    <section className="min-w-0 max-w-[640px] rounded-panel bg-arena px-[1.125rem] py-5 md:px-7 md:py-6">
      <p className="text-apoyo font-semibold text-tinta-suave">Ejemplo para entenderlo</p>
      <h2 className="mt-1 text-seccion md:text-seccion-ancha">{example.title}</h2>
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
      <p className="mt-4 text-cuerpo font-semibold">Moraleja práctica: {example.keyTakeaway}</p>
      <p className="mt-4 text-apoyo text-tinta-suave">
        Caso y precios ilustrativos. Los precios cambian según el carro, la ciudad y el taller.
      </p>
    </section>
  );
}
