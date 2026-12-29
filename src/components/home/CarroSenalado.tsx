import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** Línea que sale del letrero; el punto cae sobre la pieza. */
const LINEA =
  "absolute -ml-[0.75px] w-[1.5px] bg-principal after:absolute after:left-1/2 after:h-[11px] after:w-[11px] after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:border-[2.5px] after:border-principal-fuerte after:bg-superficie after:content-['']";

/** En celular, el vw evita que las palabras se partan con el texto muy agrandado. */
function Letrero({ pieza, texto }: { pieza: string; texto: string }) {
  return (
    <>
      <strong className="block hyphens-auto break-words text-[min(1rem,7vw)] font-bold leading-tight text-principal-fuerte md:text-[1.125rem]">
        {pieza}
      </strong>
      <span className="block break-words text-[min(0.9375rem,6.2vw)] leading-[1.3] md:text-[1rem]">
        {texto}
      </span>
    </>
  );
}

/**
 * El sello de la página: una línea sale de cada pieza y sostiene su explicación.
 * Las posiciones van en porcentajes de la imagen. Los letreros de arriba crecen hacia arriba.
 */
export function CarroSenalado() {
  return (
    <Link href="/carro" className="group relative block rounded-control text-tinta">
      {/* 65 % es donde baja la línea del amortiguador */}
      <span className="grid grid-cols-[minmax(0,65fr)_minmax(0,35fr)] items-end">
        <span className="w-fit min-w-[52.3%] max-w-full justify-self-end border-b-[1.5px] border-principal pb-1.5">
          <Letrero pieza="Amortiguador" texto="Controla el rebote" />
        </span>
        <span className="ml-[14px] border-b-[1.5px] border-principal pb-1.5">
          <Letrero pieza="Batería" texto="Arranca el carro" />
        </span>
      </span>

      <span className="relative block">
        <Image
          src="/inicio/carro.webp"
          alt="Carro transparente con tres piezas señaladas."
          width={1200}
          height={712}
          unoptimized
          priority
          className="block h-auto w-full"
        />
        <span className={`${LINEA} left-[65%] top-0 h-[64%] after:top-full`} />
        <span className={`${LINEA} left-[87%] top-0 h-[49%] after:top-full`} />
        <span className={`${LINEA} bottom-0 left-[13.6%] top-[63%] after:top-0`} />
      </span>

      <span className="block md:flex md:flex-wrap md:items-end md:justify-between">
        <span className="ml-[calc(13.6%-0.75px)] block w-[56%] border-t-[1.5px] border-principal pt-1.5 md:w-[36%]">
          <Letrero pieza="Disco de freno" texto="Detiene la rueda" />
        </span>
        <span className="mt-3 flex min-h-[44px] items-center gap-1.5 text-cuerpo font-bold text-principal group-hover:text-principal-fuerte md:ml-auto md:mt-0">
          <span className="min-w-0 underline decoration-2 underline-offset-[5px]">
            Ver el carro por dentro
          </span>
          <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
