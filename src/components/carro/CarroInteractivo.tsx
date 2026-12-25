"use client";

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { Power, RotateCcw, RotateCw } from "lucide-react";
import { VideoLeccion } from "@/components/course/visual/VideoLeccion";
import { buscarPieza, SISTEMA_MOTOR, type PiezaId, type Vista } from "./contenido";
import type { Mandos } from "./Escena";

// three y todo el 3D se descargan aparte, y solo en esta página
const Escena = dynamic(() => import("./Escena"), { ssr: false });

const VISTAS: { id: Vista; nombre: string }[] = [
  { id: "carro", nombre: "Carro completo" },
  { id: "motor", nombre: "Motor" },
];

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
  const [vista, setVista] = useState<Vista>("carro");
  const [piezaId, setPiezaId] = useState<PiezaId | null>(null);
  const [encendido, setEncendido] = useState(false);
  const reducido = useMenosMovimiento();
  const mandos = useRef<Mandos | null>(null);
  const cajaRef = useRef<HTMLDivElement>(null);
  const fichaRef = useRef<HTMLDivElement>(null);

  const pieza = buscarPieza(piezaId);
  const con3D = estado !== "sin3D" && estado !== "perdido";

  const abrir = useCallback(() => {
    setAvance(0);
    setEstado(hay3D() ? "cargando" : "sin3D");
  }, []);
  useEffect(abrir, [abrir]);

  const alTerminar = useCallback(() => setEstado("listo"), []);
  const alFallar = useCallback(() => setEstado("sin3D"), []);
  const alPerder = useCallback(() => {
    setEncendido(false);
    setEstado("perdido");
  }, []);

  function verVista(nueva: Vista) {
    setVista(nueva);
    if (nueva === "motor") return;
    // El carro completo es el punto de partida: pintado, quieto y sin nada elegido
    setPiezaId(null);
    setEncendido(false);
  }

  /** Volver a tocar la misma pieza la suelta. */
  function elegir(id: PiezaId) {
    setPiezaId(id === piezaId ? null : id);
    setVista("motor");
  }

  function alternarMotor() {
    setVista("motor");
    setEncendido(!encendido);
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
                className="h-[max(240px,min(430px,84vw,100svh_-_var(--alto-encabezado)_-_var(--alto-menu)_-_var(--hueco-sello)_-_100px))] overflow-hidden rounded-panel border-2 border-principal bg-suave"
              >
                {estado !== "revisando" && (
                  <SiFalla alFallar={alFallar}>
                    <Escena
                      vista={vista}
                      pieza={piezaId}
                      encendido={encendido}
                      reducido={reducido}
                      mandos={mandos}
                      alTocarPieza={elegir}
                      alTocarCarro={() => verVista("motor")}
                      alAvanzar={setAvance}
                      alTerminar={alTerminar}
                      alFallar={alFallar}
                      alPerder={alPerder}
                    />
                  </SiFalla>
                )}
              </div>

              {estado !== "listo" && (
                <div className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-3 rounded-panel border-2 border-principal bg-suave p-4 text-center">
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

              {pieza && estado === "listo" && (
                <div className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-x-1 rounded-control bg-principal-fuerte px-3.5 text-apoyo font-bold text-white sobre-oscuro">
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
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={alternarMotor}
                className="btn-principal min-w-0 flex-1 px-3 sm:flex-none sm:px-6"
              >
                <Power className="h-5 w-5 shrink-0" aria-hidden="true" />
                {encendido ? "Apagar motor" : "Encender motor"}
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
            <p className="mt-3 text-apoyo text-tinta-suave">{SISTEMA_MOTOR.nota}</p>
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
        {con3D && (
          <div
            role="group"
            aria-label="Qué parte ver"
            className="mb-6 grid grid-cols-2 overflow-hidden rounded-control border-2 border-principal"
          >
            {VISTAS.map(({ id, nombre }) => (
              <button
                key={id}
                type="button"
                aria-pressed={vista === id}
                onClick={() => verVista(id)}
                className={`min-h-[48px] px-2 py-2 text-cuerpo font-bold leading-tight transition-colors duration-200 focus-visible:-outline-offset-4 ${
                  vista === id
                    ? "bg-principal text-white focus-visible:outline-white"
                    : "bg-superficie text-principal hover:bg-suave"
                }`}
              >
                {nombre}
              </button>
            ))}
          </div>
        )}

        <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
          {SISTEMA_MOTOR.tituloPiezas}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SISTEMA_MOTOR.piezas.map(({ id, nombre }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === piezaId}
              onClick={() => elegir(id)}
              className={`min-h-[48px] rounded-control border-2 border-principal px-2 py-2 text-apoyo font-bold leading-tight transition-colors duration-200 ${
                id === piezaId
                  ? "bg-principal text-white"
                  : "bg-superficie text-principal hover:bg-suave hover:text-principal-fuerte active:bg-suave"
              }`}
            >
              {nombre}
            </button>
          ))}
        </div>

        <div
          ref={fichaRef}
          tabIndex={-1}
          aria-live="polite"
          className="mt-4 rounded-panel bg-suave p-4 md:p-5"
        >
          {pieza ? (
            <>
              <h3 className="text-fila font-bold text-principal-fuerte">{pieza.nombre}</h3>
              <p className="mt-3 text-apoyo font-bold">Qué hace</p>
              <p className="text-cuerpo">{pieza.queHace ?? "Texto por aprobar"}</p>
              <p className="mt-3 text-apoyo font-bold">Pregúntale a tu mecánico</p>
              <p className="text-cuerpo">&ldquo;{pieza.pregunta}&rdquo;</p>
            </>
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
