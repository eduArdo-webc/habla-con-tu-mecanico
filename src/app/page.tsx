import Link from "next/link";
import {
  BookOpen,
  MessageCircleQuestion,
  FileSearch,
  Wrench,
  Check,
  BadgeCheck,
  AlertTriangle,
} from "lucide-react";
import { PaintedCar } from "@/components/home/PaintedCar";
import { HomeProgressCard } from "@/components/home/HomeProgressCard";

const MODULES = [
  {
    href: "/curso",
    badge: "Paso 1 · 6 lecciones cortas",
    title: "Curso: Cómo hablar con tu mecánico",
    description:
      "Entiende las partes del carro, testigos del tablero, frenos, afinación, cómo leer una cotización y tus derechos ante PROFECO.",
    cta: "Ver las 6 lecciones",
    icon: BookOpen,
  },
  {
    href: "/revisor",
    badge: "Texto o foto · Rango en MXN",
    title: "Revisor de cotizaciones",
    description:
      "Escribe lo que te quieren cobrar o sube foto de tu cotización. Te explicamos cada concepto, rangos de referencia, preguntas clave y semáforo.",
    cta: "Revisar una cotización",
    icon: FileSearch,
  },
  {
    href: "/tutor",
    badge: "Lenguaje sencillo · 24/7",
    title: "Tutor IA de mecánica",
    description:
      "Pregunta sobre ruidos, testigos o dudas de tu lección actual. Sin tecnicismos raros y adaptado al vocabulario de México.",
    cta: "Preguntar al Tutor",
    icon: MessageCircleQuestion,
  },
  {
    href: "/simulador",
    badge: "5 escenarios reales",
    title: "Visita al taller simulada",
    description:
      "Practica frente a un mecánico virtual antes de ir al taller real: descubre cuándo el cobro es honesto y cuándo está inflado.",
    cta: "Practicar en el taller",
    icon: Wrench,
  },
];

const PROMISES = ["100% gratis", "Español de México", "Para principiantes"];

export default function HomePage() {
  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Fachada del taller: muro pintado arriba y guardapolvo oscuro abajo */}
      <section className="-mt-6 sm:-mt-8">
        <div className="muro-completo [--muro:rgb(var(--acento))]">
          <div className="grid items-end gap-x-8 gap-y-6 pt-8 sm:pt-12 lg:grid-cols-[1.1fr_1fr]">
            <div className="lg:pb-14">
              <h1 className="rotulo-sombra text-[2.15rem] leading-[1.06] text-principal-fuerte sm:text-5xl lg:text-[3.6rem]">
                Entiende lo que te dice tu mecánico y evita pagar de más por tu carro
              </h1>
              <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-tinta sm:text-lg">
                No necesitas saber de motores para defender tu bolsillo. Aprende qué significan las
                refacciones, qué preguntar antes de autorizar un trabajo y cómo detectar cobros
                inflados en el taller o en la agencia.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/curso" className="btn-principal">
                  Empezar curso piloto
                </Link>
                <Link href="/revisor" className="btn-secundario">
                  Revisar mi cotización
                </Link>
              </div>
            </div>
            <PaintedCar className="mx-auto w-full max-w-[290px] sm:max-w-sm lg:max-w-none" />
          </div>
        </div>
        <div className="muro-completo h-1.5 [--muro:rgb(var(--fondo))]" />
        <div className="muro-completo [--muro:rgb(var(--principal-fuerte))]">
          <ul className="flex flex-col gap-x-10 gap-y-1.5 py-4 text-base font-semibold text-white sm:flex-row sm:py-5">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-2">
                <Check
                  className="h-5 w-5 shrink-0 text-acento"
                  strokeWidth={3}
                  aria-hidden="true"
                />
                {promise}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Tarjeta de progreso sin cuenta */}
      <HomeProgressCard />

      {/* Los 4 módulos, como la lista de servicios de un taller */}
      <section aria-labelledby="modulos-heading">
        <h2
          id="modulos-heading"
          className="text-3xl leading-tight text-principal-fuerte sm:text-4xl"
        >
          ¿Qué quieres hacer hoy?
        </h2>
        <p className="mt-2 text-base text-tinta-suave">
          Elige una herramienta según tu situación actual con tu carro.
        </p>

        <div className="mt-5 grid gap-0.5 overflow-hidden rounded-xl border-2 border-principal bg-principal md:grid-cols-2">
          {MODULES.map(({ href, badge, title, description, cta, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex gap-4 bg-superficie p-5 transition-colors hover:bg-suave focus-visible:-outline-offset-4 sm:p-6"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-acento text-principal-fuerte">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <h3 className="font-rotulo text-xl font-normal leading-tight text-principal-fuerte sm:text-2xl">
                  {title}
                </h3>
                <p className="mt-1 text-sm font-semibold text-tinta-suave">{badge}</p>
                <p className="mt-2 text-base leading-relaxed">{description}</p>
                <span className="mt-auto pt-4 text-base font-bold text-principal underline decoration-acento decoration-[3px] underline-offset-[6px] group-hover:decoration-principal">
                  {cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reglas de oro rápidas */}
      <section className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <div className="flex gap-3">
          <BadgeCheck className="h-7 w-7 shrink-0 text-bien" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-bold leading-snug">
              Pide siempre tu cotización desglosada y tus piezas viejas
            </h3>
            <p className="mt-1.5 text-base leading-relaxed text-tinta-suave">
              En México tienes derecho a saber cuánto cuesta cada refacción por separado de la mano
              de obra antes de autorizar cualquier reparación.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <AlertTriangle className="h-7 w-7 shrink-0 text-peligro" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-bold leading-snug">
              ¿Testigo rojo, humo, olor a gasolina o no frena?
            </h3>
            <p className="mt-1.5 text-base leading-relaxed text-tinta-suave">
              Nunca manejes el carro así &ldquo;para llegar al taller&rdquo;. Oríllate con
              precaución, apaga el motor y pide asistencia vial o grúa.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
