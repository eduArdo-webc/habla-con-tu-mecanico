import type { ComponentType, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bot,
  Camera,
  ChevronRight,
  Fuel,
  HandCoins,
  OctagonAlert,
  Scale,
  TriangleAlert,
  UserX,
} from "lucide-react";
import { CarroSenalado } from "@/components/home/CarroSenalado";
import {
  DibujoCotizacion,
  DibujoLeccion,
  DibujoPreciosSeparados,
  DibujoPregunta,
  IconoFreno,
  IconoHumo,
} from "@/components/home/Dibujos";
import { HomeProgressCard } from "@/components/home/HomeProgressCard";
import { Muro } from "@/components/ui/Muro";
import { ALL_LESSONS } from "@/lib/course/lessons";

const LECCIONES = ALL_LESSONS.map(({ slug, icon }) => ({ slug, icon }));

const SENALES: { texto: string; icono: ComponentType<{ className?: string }> }[] = [
  { texto: "Testigo rojo", icono: TriangleAlert },
  { texto: "Humo", icono: IconoHumo },
  { texto: "Huele a gasolina", icono: Fuel },
  { texto: "No frena", icono: IconoFreno },
];

const RAZONES = [
  { texto: "Es gratis", icono: HandCoins },
  { texto: "No pide cuenta", icono: UserX },
  { texto: "Tus derechos, según la ley del consumidor", icono: Scale },
  { texto: "La IA puede fallar: confirma en el taller", icono: Bot },
];

const LOSETA =
  "flex min-w-0 flex-col overflow-hidden rounded-panel border-[1.5px] transition-colors duration-200 hover:border-principal";
const PINTA = "grid flex-1 place-items-center px-3 pb-1 pt-4 md:pt-5";
const NOMBRE =
  "flex min-w-0 items-center justify-between gap-2 px-3.5 pb-3.5 pt-2.5 text-fila font-bold leading-[1.2] text-principal-fuerte";

function Loseta({ href, dibujo, nombre }: { href: string; dibujo: ReactNode; nombre: string }) {
  return (
    <Link href={href} className={`${LOSETA} border-borde bg-superficie`}>
      <span className={PINTA}>{dibujo}</span>
      <span className={NOMBRE}>{nombre}</span>
    </Link>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-12 md:space-y-[4.5rem]">
      <Muro>
        {/* Si el texto agrandado no cabe al lado del carro, el carro baja solo */}
        <div className="pb-6 pt-7 md:flex md:flex-wrap md:items-center md:gap-8 md:pb-10 md:pt-12">
          <div className="min-w-0 md:max-w-[28rem] md:flex-[1_1_20rem]">
            <h1 className="break-words text-portada text-principal-fuerte md:text-portada-ancha">
              Entiende lo que te cobra el taller antes de pagar
            </h1>
            <p className="mt-3.5 max-w-[44ch] text-cuerpo md:text-[1.25rem] md:leading-normal">
              Tómale foto a tu cotización y te la explicamos.
            </p>
            <div className="mt-5 grid gap-3 md:flex md:flex-wrap">
              <Link href="/revisor" className="btn-principal px-[16px] md:px-5">
                <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
                Revisar mi cotización
              </Link>
              <Link href="/curso" className="btn-secundario px-[16px] md:px-5">
                Empezar el curso
              </Link>
            </div>
            <p className="mt-3 text-apoyo text-tinta-suave">Gratis y sin cuenta.</p>
          </div>
          <div className="mt-8 min-w-0 md:-mr-6 md:mt-0 md:flex-[1_1_20rem]">
            <CarroSenalado />
          </div>
        </div>
      </Muro>

      <section aria-labelledby="necesitas-heading">
        <h2
          id="necesitas-heading"
          className="mb-4 text-seccion text-principal-fuerte md:text-seccion-ancha"
        >
          ¿Qué necesitas hoy?
        </h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:flex md:flex-wrap md:gap-4">
          <Link href="/revisor" className={`${LOSETA} border-suave bg-suave md:flex-[7_1_16rem]`}>
            <span className={PINTA}>
              <DibujoCotizacion className="h-auto w-full max-w-[330px] md:max-w-[400px]" />
            </span>
            <span className={`${NOMBRE} md:px-5 md:pb-5 md:pt-4 md:text-[1.5rem] md:leading-[1.2]`}>
              <span className="min-w-0 break-words">Revisar una cotización</span>
              <ChevronRight className="h-5 w-5 shrink-0 text-principal" aria-hidden="true" />
            </span>
          </Link>

          {/* Dos columnas; con el texto agrandado, una */}
          <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,max(8.5rem,45%)),1fr))] gap-3 md:flex-[10_1_24rem] md:gap-4">
            <Loseta
              href="/tutor"
              nombre="Preguntar una duda"
              dibujo={<DibujoPregunta className="h-auto w-full max-w-[330px]" />}
            />
            <Loseta
              href="/curso"
              nombre="Aprender paso a paso"
              dibujo={<DibujoLeccion className="h-auto w-full max-w-[330px]" />}
            />
            <Link
              href="/carro"
              className={`${LOSETA} col-span-full border-borde bg-superficie md:flex-row-reverse`}
            >
              {/* La imagen es más grande que su ventana, para ver el motor de cerca */}
              <span className="relative block h-[150px] overflow-hidden bg-suave md:h-auto md:min-h-[170px] md:flex-[1.5]">
                <Image
                  src="/inicio/carro.webp"
                  alt=""
                  width={1200}
                  height={712}
                  unoptimized
                  className="absolute bottom-[-26px] right-[-14px] h-auto w-[620px] max-w-none"
                />
              </span>
              <span className={`${NOMBRE} pt-3 md:flex-1 md:p-5`}>
                <span className="min-w-0 break-words">Ver mi carro por dentro</span>
                <ChevronRight className="h-5 w-5 shrink-0 text-principal" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="emergencia-heading"
        className="rounded-panel border-[1.5px] border-peligro-borde bg-peligro-suave p-[16px] md:flex md:flex-wrap md:items-center md:gap-x-8 md:gap-y-5 md:px-7 md:py-5"
      >
        <h2
          id="emergencia-heading"
          className="flex min-w-0 items-center gap-[10px] text-[1.375rem] leading-[1.2] text-peligro-fuerte md:flex-[0_1_24rem] md:text-seccion"
        >
          <OctagonAlert className="h-[32px] w-[32px] shrink-0 text-peligro" aria-hidden="true" />
          <span className="min-w-0 break-words">
            No manejes: oríllate, apaga el motor y pide grúa
          </span>
        </h2>
        {/* Cuatro en fila; con el texto agrandado, dos */}
        <ul className="mt-3.5 grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(3.9rem,100%),1fr))] gap-x-[8px] gap-y-3 text-center md:mt-0 md:flex-[1_1_24rem] md:gap-x-7">
          {SENALES.map(({ texto, icono: Icono }) => (
            <li key={texto} className="min-w-0 break-words text-[1rem] font-semibold leading-[1.2]">
              <span
                aria-hidden="true"
                className="mx-auto mb-1.5 grid h-[56px] w-[56px] place-items-center rounded-full bg-peligro text-white"
              >
                <Icono className="h-[30px] w-[30px]" />
              </span>
              {texto}
            </li>
          ))}
        </ul>
      </section>

      <HomeProgressCard lecciones={LECCIONES} />

      <section aria-labelledby="confiar-heading">
        <h2
          id="confiar-heading"
          className="mb-5 text-seccion text-principal-fuerte md:text-seccion-ancha"
        >
          Por qué confiar
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(8.5rem,45%)),1fr))] gap-x-4 gap-y-6 md:grid-cols-[repeat(auto-fit,minmax(min(100%,max(9.5rem,20%)),1fr))] md:gap-6">
          {RAZONES.map(({ texto, icono: Icono }) => (
            <li
              key={texto}
              className="grid min-w-0 content-start gap-2 text-fila font-bold text-principal-fuerte [text-wrap:balance]"
            >
              <Icono className="h-9 w-9 text-principal" strokeWidth={1.75} aria-hidden="true" />
              {texto}
            </li>
          ))}
        </ul>
      </section>

      {/* Consejo: en arena, sin ícono de aviso ni borde */}
      <div className="grid gap-4 rounded-panel bg-arena px-[1.125rem] py-5 md:flex md:flex-wrap md:items-center md:gap-x-10 md:px-7 md:py-6">
        <DibujoPreciosSeparados className="h-auto w-full max-w-[300px] md:mr-5" />
        <p className="min-w-0 break-words text-[1.375rem] font-bold leading-[1.3] [text-wrap:balance] md:flex-[1_1_16rem] md:text-[1.75rem] md:leading-[1.2]">
          Pide cada precio por separado y tus piezas viejas
        </p>
      </div>
    </div>
  );
}
