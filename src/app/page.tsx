import Link from "next/link";
import {
  BookOpen,
  MessageCircleQuestion,
  FileSearch,
  Wrench,
  ShieldCheck,
  ArrowRight,
  BadgeCheck,
  AlertTriangle,
} from "lucide-react";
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
    accent: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    href: "/revisor",
    badge: "Texto o foto · Rango en MXN",
    title: "Revisor de cotizaciones",
    description:
      "Escribe lo que te quieren cobrar o sube foto de tu cotización. Te explicamos cada concepto, rangos de referencia, preguntas clave y semáforo.",
    cta: "Revisar una cotización",
    icon: FileSearch,
    accent: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    href: "/tutor",
    badge: "Lenguaje sencillo · 24/7",
    title: "Tutor IA de mecánica",
    description:
      "Pregunta sobre ruidos, testigos o dudas de tu lección actual. Sin tecnicismos raros y adaptado al vocabulario de México.",
    cta: "Preguntar al Tutor",
    icon: MessageCircleQuestion,
    accent: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    href: "/simulador",
    badge: "5 escenarios reales",
    title: "Visita al taller simulada",
    description:
      "Practica frente a un mecánico virtual antes de ir al taller real: descubre cuándo el cobro es honesto y cuándo está inflado.",
    cta: "Practicar en el taller",
    icon: Wrench,
    accent: "bg-amber-50 text-amber-800 border-amber-200",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero principal */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 via-blue-700 to-slate-900 p-6 text-white shadow-md sm:p-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-blue-50 backdrop-blur">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            100% gratis · Español de México · Para principiantes
          </span>
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Entiende lo que te dice tu mecánico y evita pagar de más por tu carro
          </h1>
          <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
            No necesitas saber de motores para defender tu bolsillo. Aprende qué significan las
            refacciones, qué preguntar antes de autorizar un trabajo y cómo detectar cobros inflados
            en el taller o en la agencia.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/curso"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-800 shadow-sm transition hover:bg-blue-50"
            >
              Empezar curso piloto
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/revisor"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Revisar mi cotización
            </Link>
          </div>
        </div>
      </section>

      {/* Tarjeta de progreso sin cuenta */}
      <HomeProgressCard />

      {/* Los 4 módulos */}
      <section aria-labelledby="modulos-heading" className="space-y-4">
        <div>
          <h2 id="modulos-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">
            ¿Qué quieres hacer hoy?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Elige una herramienta según tu situación actual con tu carro.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {MODULES.map(({ href, badge, title, description, cta, icon: Icon, accent }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${accent}`}
                  >
                    {badge}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-blue-700 group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-blue-700">
                {cta}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Reglas de oro rápidas */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
        <div className="flex gap-3">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Pide siempre tu cotización desglosada y tus piezas viejas
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              En México tienes derecho a saber cuánto cuesta cada refacción por separado de la mano
              de obra antes de autorizar cualquier reparación.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              ¿Testigo rojo, humo, olor a gasolina o no frena?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Nunca manejes el carro así &ldquo;para llegar al taller&rdquo;. Oríllate con
              precaución, apaga el motor y pide asistencia vial o grúa.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
