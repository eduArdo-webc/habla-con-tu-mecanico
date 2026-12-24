import type { ReactNode } from "react";

/** Fachada pintada: muro rosa, línea blanca y guardapolvo oscuro, de orilla a orilla. */
export function Muro({ children, guarda }: { children: ReactNode; guarda?: ReactNode }) {
  return (
    <div className="-mt-6 md:-mt-8 [&_.btn-discreto]:text-principal-fuerte [&_:focus-visible]:outline-principal-fuerte">
      <div className="muro-completo text-tinta [--muro:rgb(var(--acento))]">{children}</div>
      <div className="muro-completo h-1.5 [--muro:rgb(var(--superficie))]" />
      {guarda ? (
        <div className="muro-completo text-white [--muro:rgb(var(--principal-fuerte))]">
          {guarda}
        </div>
      ) : (
        <div className="muro-completo h-2.5 [--muro:rgb(var(--principal-fuerte))]" />
      )}
    </div>
  );
}

type CabeceraMuroProps = {
  /** Lo que va arriba de todo, como el enlace para volver. */
  antes?: ReactNode;
  etiqueta?: ReactNode;
  titulo: ReactNode;
  texto?: ReactNode;
  accion?: ReactNode;
  /** Debajo del texto; desde 1024 px, a la derecha. */
  lateral?: ReactNode;
};

/** Cabecera de todas las páginas menos el inicio. El título es el h1. */
export function CabeceraMuro({
  antes,
  etiqueta,
  titulo,
  texto,
  accion,
  lateral,
}: CabeceraMuroProps) {
  return (
    <Muro>
      <div
        className={`pb-5 pt-[22px] md:pb-[30px] md:pt-[34px] ${
          lateral ? "lg:grid lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-12" : ""
        }`}
      >
        <div className="min-w-0">
          {antes && <div className="mb-2 [&>.btn-discreto]:-ml-3.5">{antes}</div>}
          {etiqueta && <p className="mb-2 text-apoyo font-semibold">{etiqueta}</p>}
          <h1 className="text-pagina text-principal-fuerte md:text-pagina-ancha">{titulo}</h1>
          {texto && <p className="mt-3 max-w-[62ch] text-cuerpo">{texto}</p>}
          {accion && (
            <div className="mt-4 grid gap-3 md:mt-6 md:flex md:flex-wrap md:items-center">
              {accion}
            </div>
          )}
        </div>
        {lateral && (
          <div className="mt-4 min-w-0 border-principal-fuerte lg:mt-0 lg:border-l-[3px] lg:pl-5">
            {lateral}
          </div>
        )}
      </div>
    </Muro>
  );
}
