import Link from "next/link";
import {
  BookOpen,
  MessageCircleQuestion,
  FileSearch,
  Wrench,
  Check,
  BadgeCheck,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { PaintedCar } from "@/components/home/PaintedCar";
import { HomeProgressCard } from "@/components/home/HomeProgressCard";
import { Ficha } from "@/components/ui/Ficha";
import { Muro } from "@/components/ui/Muro";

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
    <div className="space-y-9 md:space-y-[52px]">
      {/* Fachada del taller, con las promesas en el guardapolvo */}
      <Muro
        guarda={
          <ul className="flex flex-wrap gap-x-[18px] gap-y-1 py-3.5 text-cuerpo font-semibold md:gap-x-9 md:gap-y-2 md:py-[18px]">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-2">
                <Check className="h-5 w-5 shrink-0 text-acento" aria-hidden="true" />
                {promise}
              </li>
            ))}
          </ul>
        }
      >
        <div className="grid gap-[18px] pt-7 md:grid-cols-[1fr_1.05fr] md:items-end md:gap-x-10 md:gap-y-[22px] md:pt-12">
          <h1 className="rotulo-sombra text-portada text-principal-fuerte md:col-span-2 md:text-portada-ancha">
            Entiende lo que te dice tu mecánico y evita pagar de más por tu carro
          </h1>
          <div className="min-w-0 md:pb-12">
            <p className="-mt-1 max-w-[62ch] text-cuerpo md:mt-0">
              No necesitas saber de motores para defender tu bolsillo. Aprende qué significan las
              refacciones, qué preguntar antes de autorizar un trabajo y cómo detectar cobros
              inflados en el taller o en la agencia.
            </p>
            <div className="mt-[18px] grid gap-3 md:mt-6 md:flex md:flex-wrap">
              <Link href="/curso" className="btn-principal">
                Empezar curso piloto
              </Link>
              <Link href="/revisor" className="btn-secundario">
                Revisar mi cotización
              </Link>
            </div>
          </div>
          <PaintedCar className="mx-auto w-[236px] max-w-full md:w-full" />
        </div>
      </Muro>

      {/* Tarjeta de progreso sin cuenta */}
      <HomeProgressCard />

      {/* Los 4 módulos, como la lista de servicios de un taller */}
      <section aria-labelledby="modulos-heading">
        <h2
          id="modulos-heading"
          className="font-rotulo text-pagina font-normal text-principal-fuerte md:text-pagina-ancha"
        >
          ¿Qué quieres hacer hoy?
        </h2>
        <p className="mt-1.5 text-cuerpo text-tinta-suave">
          Elige una herramienta según tu situación actual con tu carro.
        </p>

        <div className="mt-[18px] grid gap-0.5 overflow-hidden rounded-panel border-2 border-principal bg-principal md:grid-cols-2">
          {MODULES.map(({ href, badge, title, description, cta, icon }) => (
            <Link
              key={href}
              href={href}
              className="fila content-start gap-x-3.5 px-4 py-[18px] focus-visible:rounded-[14px] md:p-6"
            >
              <Ficha icono={icon} tono="adorno" />
              <div className="min-w-0 flex-1 basis-36">
                <h3 className="text-fila font-bold text-principal-fuerte">{title}</h3>
                <p className="mt-0.5 text-apoyo text-tinta-suave">{badge}</p>
              </div>
              <p className="mt-2.5 min-w-0 max-w-[62ch] basis-full text-cuerpo lg:pl-[3.875rem]">
                {description}
              </p>
              <span className="mt-2 flex min-h-7 min-w-0 basis-full items-center justify-between gap-2 text-cuerpo font-bold text-principal lg:justify-start lg:pl-[3.875rem]">
                <span className="min-w-0">{cta}</span>
                <ChevronRight className="fila-flecha h-5 w-5 shrink-0" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Reglas de oro rápidas */}
      <section className="grid gap-3.5 md:grid-cols-2 md:items-start md:gap-8">
        <div className="flex flex-wrap items-start gap-3 py-1 pr-4 md:pt-[17px]">
          <BadgeCheck className="h-7 w-7 shrink-0 text-bien" aria-hidden="true" />
          <div className="min-w-0 flex-1 basis-36">
            <h3 className="text-subtitulo font-bold">
              Pide siempre tu cotización desglosada y tus piezas viejas
            </h3>
            <p className="mt-1.5 max-w-[62ch] text-cuerpo">
              En México tienes derecho a saber cuánto cuesta cada refacción por separado de la mano
              de obra antes de autorizar cualquier reparación.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-3 rounded-control border-[1.5px] border-peligro-borde bg-peligro-suave p-4">
          <AlertTriangle className="h-7 w-7 shrink-0 text-peligro" aria-hidden="true" />
          <div className="min-w-0 flex-1 basis-36">
            <h3 className="text-subtitulo font-bold text-peligro-fuerte">
              ¿Testigo rojo, humo, olor a gasolina o no frena?
            </h3>
            <p className="mt-1.5 max-w-[62ch] text-cuerpo">
              Nunca manejes el carro así &ldquo;para llegar al taller&rdquo;. Oríllate con
              precaución, apaga el motor y pide asistencia vial o grúa.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
