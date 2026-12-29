"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Car, AlertTriangle, Disc, Wrench, FileText, ShieldCheck } from "lucide-react";
import { progressRepository } from "@/lib/storage/progress";
import { Camino } from "@/components/ui/Camino";

/** Los mismos íconos que usa la lista del curso. */
const ICON_MAP = { Car, AlertTriangle, Disc, Wrench, FileText, ShieldCheck } as const;

/** La página le pasa solo lo necesario, para no cargar el texto de las lecciones en el inicio. */
export function HomeProgressCard({ lecciones }: { lecciones: { slug: string; icon: string }[] }) {
  const [completadas, setCompletadas] = useState<string[]>([]);
  const [currentSlug, setCurrentSlug] = useState("partes-basicas-del-carro");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const state = progressRepository.getState();
      setCompletadas(Object.keys(state.lessons).filter((slug) => state.lessons[slug].completed));
      if (state.currentLessonSlug) {
        setCurrentSlug(state.currentLessonSlug);
      }
    };
    sync();
    setMounted(true);
    window.addEventListener("hctm-progress-updated", sync);
    return () => window.removeEventListener("hctm-progress-updated", sync);
  }, []);

  const total = lecciones.length;
  const estaHecha = (slug: string) => mounted && completadas.includes(slug);
  const completedCount = lecciones.filter(({ slug }) => estaHecha(slug)).length;
  const actual = lecciones.find(({ slug }) => !estaHecha(slug))?.slug;

  return (
    <section aria-labelledby="avance-heading">
      <h2
        id="avance-heading"
        className="mb-5 text-seccion text-principal-fuerte md:mb-4 md:text-seccion-ancha"
      >
        {completedCount === 0
          ? "Empieza desde cero"
          : completedCount === total
            ? `¡Completaste las ${total} lecciones!`
            : `Llevas ${completedCount} de ${total} lecciones`}
      </h2>
      <div className="grid gap-8 md:flex md:flex-wrap md:items-end md:gap-x-10 md:gap-y-6">
        <div className="min-w-0 md:flex-[1_1_20rem]">
          <Camino
            etiqueta={`${completedCount} de ${total} lecciones`}
            pasos={lecciones.map(({ slug, icon }) => ({
              icono: ICON_MAP[icon as keyof typeof ICON_MAP] ?? Car,
              estado: estaHecha(slug) ? "hecha" : slug === actual ? "actual" : "pendiente",
            }))}
          />
        </div>
        <Link
          href={completedCount > 0 ? `/curso/${currentSlug}` : "/curso"}
          className="btn-secundario"
        >
          {completedCount > 0 ? "Continuar curso" : "Empezar curso gratis"}
        </Link>
      </div>
    </section>
  );
}
