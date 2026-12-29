"use client";

import {
  Component,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import dynamic from "next/dynamic";
import {
  ArrowUpDown,
  Car,
  CircleStop,
  Cog,
  Droplets,
  ListRestart,
  Power,
  RotateCcw,
  RotateCw,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { VideoLeccion } from "@/components/course/visual/VideoLeccion";
import { AvisoServicio } from "@/components/ui/AvisoServicio";
import {
  buscarPieza,
  SISTEMAS,
  type PiezaId,
  type SistemaDelCarro,
  type SistemaId,
  type Vista,
} from "./contenido";
import type { Mandos } from "./Escena";
import type { Aviso } from "./sistemas";

// three y todo el 3D se descargan aparte, y solo en esta página
const Escena = dynamic(() => import("./Escena"), { ssr: false });

const LOS_SISTEMAS = Object.keys(SISTEMAS) as SistemaId[];
const VISTAS: Vista[] = ["carro", ...LOS_SISTEMAS];
const ICONOS: Record<SistemaId, LucideIcon> = {
  motor: Power,
  enfriamiento: Droplets,
  electrico: Zap,
  suspension: ArrowUpDown,
  frenos: CircleStop,
  caja: Cog,
};

/** Botones para elegir sistema o pieza. */
const OPCION =
  "flex min-h-[48px] min-w-0 items-center gap-2 rounded-control border-[1.5px] px-[10px] py-2 text-left font-bold leading-tight transition-colors duration-200";
const OPCION_ELEGIDA = "border-principal bg-principal text-white";
const OPCION_LIBRE =
  "border-borde-fuerte bg-superficie text-principal-fuerte hover:border-principal hover:bg-suave active:bg-suave";

const MENOS_MOVIMIENTO = "(prefers-reduced-motion: reduce)";
const useMenosMovimiento = () =>
  useSyncExternalStore(
    (avisar) => {
      const consulta = matchMedia(MENOS_MOVIMIENTO);
      consulta.addEventListener("change", avisar);
      return () => consulta.removeEventListener("change", avisar);
    },
    () => matchMedia(MENOS_MOVIMIENTO).matches,
    () => false
  );

/** Se revisa antes de bajar el 3D: si el navegador no puede, ni se descarga. */
const hay3D = () => {
  try {
    const prueba = document.createElement("canvas").getContext("webgl2");
    prueba?.getExtension("WEBGL_lose_context")?.loseContext();
    return prueba !== null;
  } catch {
    return false;
  }
};

/** Si el 3D truena o no se pudo descargar, avisa en vez de tirar la página. */
class SiFalla extends Component<{ alFallar: () => void; children: ReactNode }> {
  state = { fallo: false };
  static getDerivedStateFromError = () => ({ fallo: true });
  componentDidCatch() {
    this.props.alFallar();
  }
  render() {
    return this.state.fallo ? null : this.props.children;
  }
}

/** Lo que se le dice al lector de pantalla: solo los cambios de color, no cada número. */
const dichoDe = (carga: number) => {
  if (carga === 100) return "Batería llena.";
  if (carga < 20) return "Batería abajo de 20 %.";
  return carga < 50 ? "Batería abajo de 50 %." : "";
};
/** Carga de la batería. La escena la cambia sola, para no repetir toda la página en cada número. */
function Medidor({ ref }: { ref: Ref<(carga: number) => void> }) {
  const [carga, setCarga] = useState(100);
  useImperativeHandle(ref, () => (nueva) => setCarga(Math.ceil(nueva * 100)), []);
  const color = carga < 20 ? "bg-peligro" : carga < 50 ? "bg-cuidado" : "bg-principal";
  return (
    <div className="rounded-control border-[1.5px] border-borde-fuerte bg-superficie px-3 py-1.5 sm:ml-auto">
      <p aria-hidden="true" className="text-apoyo font-bold tabular-nums text-principal-fuerte">
        Batería {carga} %
      </p>
      <div
        role="meter"
        aria-label="Carga de la batería"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={carga}
        className="mt-1 h-2.5 overflow-hidden rounded-tramo border border-borde-fuerte bg-suave"
      >
        <div className={`h-full ${color}`} style={{ width: `${carga}%` }} />
      </div>
      <p role="status" className="sr-only">
        {dichoDe(carga)}
      </p>
    </div>
  );
}

interface CarroInteractivoProps {
  /** Lo que se ve cuando no hay 3D. */
  video: { carpeta: string; segundos: number; nombre: string; texto: string[] };
}

export function CarroInteractivo({ video }: CarroInteractivoProps) {
  /** revisando: aún no se sabe si hay 3D. perdido: se abrió, pero el navegador lo cerró. */
  const [estado, setEstado] = useState<"revisando" | "cargando" | "listo" | "sin3D" | "perdido">(
    "revisando"
  );
  const [avance, setAvance] = useState(0);
  const [vistaElegida, setVista] = useState<Vista>("carro");
  const [piezaId, setPiezaId] = useState<PiezaId | null>(null);
  /** La acción del sistema que se está viendo: motor encendido, pedal pisado… */
  const [encendido, setEncendido] = useState(false);
  const [vacia, setVacia] = useState(false);
  const [intento, setIntento] = useState(0);
  const reducido = useMenosMovimiento();
  const mandos = useRef<Mandos | null>(null);
  const medidor = useRef<((carga: number) => void) | null>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const fichaRef = useRef<HTMLDivElement>(null);

  const pieza = buscarPieza(piezaId);
  const con3D = estado !== "sin3D" && estado !== "perdido";
  // Sin el 3D no hay carro completo que ver: se empieza en el motor
  const vista = !con3D && vistaElegida === "carro" ? "motor" : vistaElegida;
  const sistema: SistemaDelCarro | null = vista === "carro" ? null : SISTEMAS[vista];
  // En el carro completo, el botón enciende el motor
  const { accion, nota } = sistema ?? SISTEMAS.motor;
  const textoAccion = vacia ? "Volver a empezar" : encendido ? accion.terminar : accion.empezar;
  const IconoAccion = vacia ? ListRestart : ICONOS[vista === "carro" ? "motor" : vista];

  const abrir = useCallback(() => {
    setAvance(0);
    setEstado(hay3D() ? "cargando" : "sin3D");
  }, []);
  useEffect(abrir, [abrir]);

  const alTerminar = useCallback(() => setEstado("listo"), []);
  const alFallar = useCallback(() => setEstado("sin3D"), []);
  const alEsperar = useCallback(() => {
    setAvance(0);
    setEstado("cargando");
  }, []);
  const alPerder = useCallback(() => {
    setEncendido(false);
    setVacia(false);
    setEstado("perdido");
  }, []);

  /** Cada vista empieza quieta y sin nada elegido. */
  function verVista(nueva: Vista) {
    if (nueva === vista) return;
    setVista(nueva);
    setPiezaId(null);
    setEncendido(false);
    setVacia(false);
  }

  /** Volver a tocar la misma pieza la suelta. */
  function elegir(id: PiezaId) {
    setPiezaId(id === piezaId ? null : id);
  }

  function accionar() {
    if (vista === "carro") {
      setVista("motor");
      setEncendido(true);
    } else if (vacia) {
      setVacia(false);
      setEncendido(false);
      setIntento(intento + 1);
    } else {
      // El tope se pasa una sola vez: mientras tanto, otro toque no lo interrumpe
      setEncendido(vista === "suspension" || !encendido);
    }
  }

  function alAvisar(aviso: Aviso) {
    if (aviso === "vacia") setVacia(true);
    else setEncendido(false);
  }

  function girarConTeclas(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const pasos = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!pasos) return;
    e.preventDefault();
    mandos.current?.girar(pasos);
  }

  function verFicha() {
    // El movimiento suave (o no) lo decide scroll-behavior en globals.css
    fichaRef.current?.scrollIntoView({ block: "nearest" });
    fichaRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-y-6 md:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-8">
      <div className="min-w-0">
        {con3D ? (
          <>
            <div className="relative">
              {/* El alto deja lugar para los botones de abajo entre las barras fijas */}
              <div
                ref={cajaRef}
                role="application"
                tabIndex={0}
                aria-label="Carro en 3D. Usa las flechas izquierda y derecha para girarlo."
                onKeyDown={girarConTeclas}
                className="h-[max(240px,min(430px,84vw,100svh_-_var(--alto-encabezado)_-_var(--alto-menu)_-_var(--hueco-sello)_-_100px))] overflow-hidden rounded-panel border border-borde bg-suave"
              >
                {estado !== "revisando" && (
                  <SiFalla alFallar={alFallar}>
                    <Escena
                      vista={vista}
                      pieza={piezaId}
                      encendido={encendido}
                      intento={intento}
                      reducido={reducido}
                      mandos={mandos}
                      medidor={medidor}
                      alTocarPieza={elegir}
                      alTocarCarro={verVista}
                      alAvisar={alAvisar}
                      alEsperar={alEsperar}
                      alAvanzar={setAvance}
                      alTerminar={alTerminar}
                      alFallar={alFallar}
                      alPerder={alPerder}
                    />
                  </SiFalla>
                )}
              </div>

              {estado !== "listo" && (
                <div className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-3 rounded-panel border border-borde bg-suave p-4 text-center">
                  <p role="status" className="text-cuerpo font-bold text-principal-fuerte">
                    Armando el carro…
                  </p>
                  <div
                    role="progressbar"
                    aria-label="Avance"
                    aria-valuenow={Math.round(avance * 100)}
                    className="h-2.5 w-48 max-w-full overflow-hidden rounded-tramo bg-superficie"
                  >
                    <div className="h-full bg-principal" style={{ width: `${avance * 100}%` }} />
                  </div>
                </div>
              )}

              {estado === "listo" && (
                <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start gap-2">
                  {pieza && (
                    <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-x-1 rounded-control bg-principal-fuerte px-3.5 text-apoyo font-bold text-white sobre-oscuro">
                      <span className="py-2.5">{pieza.nombre}</span>
                      <button
                        type="button"
                        onClick={verFicha}
                        className="-mr-2 min-h-[44px] px-2 underline decoration-2 underline-offset-[5px] lg:hidden"
                      >
                        Ver qué hace
                      </button>
                    </div>
                  )}
                  {vista === "electrico" && <Medidor ref={medidor} />}
                </div>
              )}
            </div>

            {/* Con el texto agrandado, los botones de girar bajan a otro renglón */}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={accionar}
                className="btn-principal min-w-0 flex-1 basis-[12.5rem] px-[12px] sm:flex-none sm:basis-auto sm:px-6"
              >
                {/* El otro texto también ocupa su lugar: así el botón no cambia de tamaño */}
                <span className="grid items-center">
                  {[...new Set([accion.empezar, accion.terminar, textoAccion])].map((texto) => (
                    <span
                      key={texto}
                      className={`flex items-center justify-center gap-[8px] text-[min(1.125rem,7vw)] [grid-area:1/1] ${
                        texto === textoAccion ? "" : "invisible"
                      }`}
                    >
                      <IconoAccion className="h-[20px] w-[20px] shrink-0" aria-hidden="true" />
                      {texto}
                    </span>
                  ))}
                </span>
              </button>
              <button
                type="button"
                onClick={() => mandos.current?.girar(-1)}
                aria-label="Girar a la izquierda"
                className="btn-secundario w-[50px] shrink-0 px-0"
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => mandos.current?.girar(1)}
                aria-label="Girar a la derecha"
                className="btn-secundario w-[50px] shrink-0 px-0"
              >
                <RotateCw className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div role="status">
              {vacia && (
                <div className="mt-3">
                  <AvisoServicio anuncia={false}>
                    La batería se vació y el carro se apagó. Sin el alternador, nada la recarga.
                  </AvisoServicio>
                </div>
              )}
            </div>
            <p className="mt-3 text-apoyo text-tinta-suave">{nota}</p>
          </>
        ) : (
          <>
            <p role="status" className="mb-4 max-w-[62ch] text-cuerpo">
              Tu navegador no pudo abrir el carro en 3D. Aquí está el video; las piezas y sus
              preguntas siguen disponibles.
            </p>
            {estado === "perdido" && (
              <button
                type="button"
                onClick={() => {
                  abrir();
                  requestAnimationFrame(() => cajaRef.current?.focus({ preventScroll: true }));
                }}
                className="btn-secundario mb-4"
              >
                Intentar de nuevo
              </button>
            )}
            <VideoLeccion
              carpeta={video.carpeta}
              segundos={video.segundos}
              nombre={video.nombre}
              descritoPor="texto-del-video"
            />
            <ol id="texto-del-video" className="sr-only">
              {video.texto.map((paso) => (
                <li key={paso}>{paso}</li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div className="min-w-0">
        {/* Dos columnas (tres en tableta). Si el nombre más largo no cabe con su ícono, una */}
        <div
          role="group"
          aria-label="Qué parte ver"
          className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(6.7rem_+_51px,40%)),1fr))] gap-2 md:grid-cols-[repeat(auto-fit,minmax(min(100%,max(6.7rem_+_51px,30%)),1fr))] lg:grid-cols-[repeat(auto-fit,minmax(min(100%,max(6.7rem_+_51px,40%)),1fr))]"
        >
          {(con3D ? VISTAS : LOS_SISTEMAS).map((id) => {
            const Icono = id === "carro" ? Car : ICONOS[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={vista === id}
                onClick={() => verVista(id)}
                className={`${OPCION} text-cuerpo ${id === "carro" ? "col-span-full" : ""} ${
                  vista === id ? OPCION_ELEGIDA : OPCION_LIBRE
                }`}
              >
                <Icono
                  className={`h-[20px] w-[20px] shrink-0 ${vista === id ? "" : "text-principal"}`}
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">
                  {id === "carro" ? "Carro completo" : SISTEMAS[id].nombre}
                </span>
              </button>
            );
          })}
        </div>

        {sistema && (
          <>
            <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
              {sistema.tituloPiezas}
            </h2>
            <div className="mb-4 mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(6.9rem_+_23px,40%)),1fr))] gap-2">
              {sistema.piezas.map(({ id, nombre }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === piezaId}
                  onClick={() => elegir(id)}
                  className={`${OPCION} text-apoyo ${
                    id === piezaId ? OPCION_ELEGIDA : OPCION_LIBRE
                  }`}
                >
                  <span className="min-w-0 break-words">{nombre}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <div
          ref={fichaRef}
          tabIndex={-1}
          aria-live="polite"
          className="rounded-panel border border-borde bg-superficie p-[16px] md:p-5"
        >
          {!sistema ? (
            <p className="text-cuerpo">Elige un sistema para ver sus piezas y cómo trabaja.</p>
          ) : pieza ? (
            <div className="relative break-words pl-[24px]">
              {/* El sello de la página: del punto junto al nombre baja la línea que explica */}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[5.5px] top-[0.742rem] -ml-[0.75px] w-[1.5px] bg-principal after:absolute after:left-1/2 after:top-0 after:h-[11px] after:w-[11px] after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:border-[2.5px] after:border-principal-fuerte after:bg-superficie after:content-['']"
              />
              <h3 className="text-fila font-bold text-principal-fuerte">{pieza.nombre}</h3>
              <p className="mt-3 text-apoyo font-bold">Qué hace</p>
              <p className="text-cuerpo">{pieza.queHace}</p>
              <p className="mt-3 text-apoyo font-bold">Pregúntale a tu mecánico</p>
              <p className="mt-1.5 w-fit max-w-full rounded-burbuja rounded-bl-[4px] bg-principal px-[18px] py-3 text-fila font-semibold leading-[1.35] text-white">
                {pieza.pregunta}
              </p>
            </div>
          ) : (
            <p className="text-cuerpo">
              {con3D ? "Toca una pieza del carro o elige una aquí." : "Elige una pieza aquí."}
            </p>
          )}
        </div>
        {pieza && (
          <button
            type="button"
            onClick={() => setPiezaId(null)}
            className="btn-discreto -ml-3 mt-1"
          >
            Quitar selección
          </button>
        )}
      </div>
    </div>
  );
}
