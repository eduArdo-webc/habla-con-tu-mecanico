import lesson01 from "@/content/lessons/01-partes-basicas.json";
import lesson02 from "@/content/lessons/02-testigos-tablero.json";
import lesson03 from "@/content/lessons/03-frenos-balatas-discos.json";
import lesson04 from "@/content/lessons/04-servicio-y-afinacion.json";
import lesson05 from "@/content/lessons/05-como-leer-cotizacion.json";
import lesson06 from "@/content/lessons/06-derechos-como-cliente.json";
import type { Lesson } from "@/types/course";

export const ALL_LESSONS: Lesson[] = [
  lesson01 as Lesson,
  lesson02 as Lesson,
  lesson03 as Lesson,
  lesson04 as Lesson,
  lesson05 as Lesson,
  lesson06 as Lesson,
].sort((a, b) => a.order - b.order);

export function getLessonBySlug(slug: string): Lesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.slug === slug);
}

export function getAdjacentLessons(slug: string): {
  prev: Lesson | null;
  next: Lesson | null;
} {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ALL_LESSONS[index - 1] : null,
    next: index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null,
  };
}
