"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  MathUtils,
  Raycaster,
  Vector2,
  WebGLRenderer,
  type DirectionalLight,
  type Object3D,
  type PerspectiveCamera,
} from "three";
import {
  acomodar,
  DISTANCIA,
  DURACION,
  ELEVACION,
  encuadrar,
  mezclar,
  type Encuadre,
} from "./camara";
import { Carro3D, NOMBRE_LLANTA, PASO_MAXIMO, type Tocables } from "./Carro3D";
import type { PiezaId, SistemaId, Vista } from "./contenido";
import { COLOR, LUGAR_MOTOR, TAREAS } from "./piezas";
import { TAREAS_DE, type Aviso } from "./sistemas";

const FONDO = "#F0E3F2"; // --suave
const PASO_DE_GIRO = 30; // grados de cada botón o flecha del teclado

/** Lo que se le puede pedir a la escena desde afuera. */
export type Mandos = {
  /** Pasos a la derecha; negativos, a la izquierda. */
  girar: (pasos: number) => void;
  /** Gira junto con el dedo o el mouse. En grados. */
  arrastrar: (azimut: number, elevacion: number) => void;
  /** Alguien tocó este punto de la ventana. `cerca`: cuántos pixeles puede fallar. */
  tocar: (x: number, y: number, cerca: number) => void;
};

interface EscenaProps {
  vista: Vista;
  pieza: PiezaId | null;
  /** La persona prendió la acción del sistema. */
  encendido: boolean;
  /** Cada vez que cambia, el sistema regresa a como estaba al principio. */
  intento: number;
  reducido: boolean;
  mandos: RefObject<Mandos | null>;
  /** Aquí se dice la carga de la batería, de 0 a 1, cada vez que cambia. */
  medidor: RefObject<((carga: number) => void) | null>;
  alTocarPieza: (pieza: PiezaId) => void;
  /** Tocaron el carro completo: qué sistema abre lo que tocaron. */
  alTocarCarro: (sistema: SistemaId) => void;
  alAvisar: (aviso: Aviso) => void;
  /** Pidieron un sistema que todavía no está armado; al terminar se avisa con `alTerminar`. */
  alEsperar: () => void;
  /** De 0 a 1, mientras se arma el carro. */
  alAvanzar: (parte: number) => void;
  alTerminar: () => void;
  /** No se pudo abrir el 3D. */
  alFallar: () => void;
  /** Se abrió, pero el navegador lo cerró después. */
  alPerder: () => void;
}

// ---- Cámara y toques ----

const apuntar = new Raycaster();
const punto = new Vector2();
const VECINDAD = Array.from({ length: 8 }, (_, i) => {
  const t = (i * Math.PI) / 4;
  return [Math.cos(t), Math.sin(t)] as const;
});

/** Nombre de la pieza a la que pertenece lo que tocó el rayo. */
const nombreDe = (objeto: Object3D | null): string =>
  objeto ? objeto.name || nombreDe(objeto.parent) : "";

type PropsCamara = Pick<
  EscenaProps,
  "vista" | "pieza" | "reducido" | "mandos" | "alTocarPieza" | "alTocarCarro"
> & { tocables: RefObject<Tocables> };

function Camara({
  vista,
  pieza,
  reducido,
  mandos,
  alTocarPieza,
  alTocarCarro,
  tocables,
}: PropsCamara) {
  const gl = useThree((estado) => estado.gl);
  const camara = useThree((estado) => estado.camera) as PerspectiveCamera;
  const invalidate = useThree((estado) => estado.invalidate);
  // Un viaje del encuadre `de` al encuadre `a`; `avance` va de 0 a 1
  const [viaje] = useState(() => {
    const a = encuadrar(vista, pieza);
    return { de: a, a, avance: 1, vista };
  });

  const ahora = (): Encuadre =>
    viaje.avance >= 1 ? viaje.a : mezclar(viaje.de, viaje.a, 1 - (1 - viaje.avance) ** 3);
  const ir = (a: Encuadre) => {
    viaje.de = ahora();
    viaje.a = a;
    viaje.avance = reducido ? 1 : 0;
    invalidate();
  };

  useEffect(() => {
    const a = encuadrar(vista, pieza, { vista: viaje.vista, encuadre: viaje.a });
    const cambia = (["objetivo", "azimut", "elevacion"] as const).some((k) => viaje.a[k] !== a[k]);
    if (viaje.vista !== vista || cambia) ir(a);
    viaje.vista = vista;
    // Solo cuando la persona cambia de vista o de pieza
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista, pieza]);

  useFrame(({ size }, delta) => {
    if (viaje.avance < 1) {
      viaje.avance = Math.min(1, viaje.avance + Math.min(delta, PASO_MAXIMO) / DURACION);
      invalidate();
    }
    acomodar(camara, ahora(), size.width / size.height);
  });

  useImperativeHandle(mandos, () => ({
    girar: (pasos) => ir({ ...viaje.a, azimut: viaje.a.azimut + pasos * PASO_DE_GIRO }),
    arrastrar: (azimut, elevacion) => {
      // Se le suma a los dos extremos: si iba de viaje, llega igual, solo que girado
      const mover = (e: Encuadre): Encuadre => ({
        ...e,
        azimut: e.azimut + azimut,
        elevacion: MathUtils.clamp(e.elevacion + elevacion, ELEVACION.minima, ELEVACION.maxima),
      });
      viaje.de = mover(viaje.de);
      viaje.a = mover(viaje.a);
      invalidate();
    },
    tocar: (x, y, cerca) => {
      const marco = gl.domElement.getBoundingClientRect();
      const primero = (dx: number, dy: number, que: Object3D) => {
        punto.set(
          ((x + dx - marco.left) / marco.width) * 2 - 1,
          1 - ((y + dy - marco.top) / marco.height) * 2
        );
        apuntar.setFromCamera(punto, camara);
        return apuntar.intersectObject(que, true).at(0)?.object ?? null;
      };
      if (vista === "carro") {
        const tocado = primero(0, 0, tocables.current.carro!);
        if (tocado) alTocarCarro(nombreDe(tocado) === NOMBRE_LLANTA ? "frenos" : "motor");
        return;
      }
      const sistema = tocables.current[vista];
      if (!sistema) return; // todavía se está armando
      // El cristal, las llantas y lo pálido no estorban: solo cuenta el sistema que se está viendo.
      // Si no le atinó a una pieza, se busca alrededor, porque algunas son chicas para un dedo
      for (const radio of [0, 0.4, 0.7, 1])
        for (const [dx, dy] of radio ? VECINDAD : [[0, 0] as const]) {
          const nombre = nombreDe(primero(dx * radio * cerca, dy * radio * cerca, sistema));
          if (nombre && nombre !== "resto") return alTocarPieza(nombre as PiezaId);
        }
    },
  }));

  return null;
}

// ---- Luces ----

// Las mismas de los videos: una principal con sombra, un relleno del lado del frente y el cielo.
// Juntas dan justo 1 sobre el piso, para que los colores salgan como en la paleta.
const PRINCIPAL = [0.444, 0.873, 0.2] as const;
const RELLENO = [0.854, 0.299, 0.427] as const;
type Direccion = readonly [x: number, y: number, z: number];
/** Los frenos se ven desde atrás, del lado del conductor: las dos luces les llegan de ahí. */
const luzDe = (vista: Vista, [x, y, z]: Direccion): Direccion =>
  vista === "frenos" ? [-x, y, -z] : [x, y, z];
const FUERZA = { ambiente: 0.13, cielo: 0.24, relleno: 0.2 };
const FUERZA_PRINCIPAL =
  (1 - FUERZA.ambiente - FUERZA.cielo - FUERZA.relleno * RELLENO[1]) / PRINCIPAL[1];
/** Zona que recibe sombras: mientras más chica, más nítidas. */
const SOMBRAS: Record<Vista, { centro: readonly [number, number, number]; radio: number }> = {
  carro: { centro: [2.2, 5, 0], radio: 21 },
  motor: { centro: LUGAR_MOTOR, radio: 11 },
  enfriamiento: { centro: LUGAR_MOTOR, radio: 11 },
  electrico: { centro: LUGAR_MOTOR, radio: 11 },
  suspension: { centro: [11, 4, 0], radio: 11 },
  frenos: { centro: [10, 4, -2.5], radio: 9 },
  caja: { centro: [12, 4, -1.5], radio: 10 },
};

function Luces({ vista }: { vista: Vista }) {
  const luz = useRef<DirectionalLight>(null);
  const gl = useThree((estado) => estado.gl);
  const invalidate = useThree((estado) => estado.invalidate);

  useLayoutEffect(() => {
    const { centro, radio } = SOMBRAS[vista];
    const principal = luz.current!;
    const lente = principal.shadow.camera;
    principal.target.position.set(...centro);
    principal.position.set(...luzDe(vista, PRINCIPAL)).multiplyScalar(radio * 3);
    principal.position.add(principal.target.position);
    principal.target.updateMatrixWorld();
    [lente.left, lente.right, lente.top, lente.bottom] = [-radio, radio, radio, -radio];
    [lente.near, lente.far] = [radio, radio * 5.5];
    lente.updateProjectionMatrix();
    principal.shadow.normalBias = 0.0025 * radio;
    // Las sombras se calculan una vez por vista y no en cada cuadro
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [vista, gl, invalidate]);

  return (
    <>
      <hemisphereLight args={["#FFFFFF", "#BFA8D6", FUERZA.ambiente * Math.PI]} />
      {/* El reflejo del piso va más fuerte que en los videos: aquí también se ve el lado de sombra */}
      <hemisphereLight args={["#FFFFFF", "#A897D0", FUERZA.cielo * Math.PI]} />
      <directionalLight position={luzDe(vista, RELLENO)} intensity={FUERZA.relleno * Math.PI} />
      <directionalLight
        ref={luz}
        castShadow
        intensity={FUERZA_PRINCIPAL * Math.PI}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={3}
        shadow-bias={-0.0004}
      />
    </>
  );
}

// ---- La escena ----

/** Arma las formas en pedacitos, soltando la página entre uno y otro para que no se congele. */
const armar = async (
  tareas: readonly (() => unknown)[],
  avisar: (parte: number) => void,
  sigue: () => boolean
) => {
  let limite = performance.now() + 8;
  for (const [i, tarea] of tareas.entries()) {
    tarea();
    if (performance.now() < limite) continue;
    avisar((i + 1) / tareas.length);
    await new Promise((listo) => setTimeout(listo));
    if (!sigue()) return;
    limite = performance.now() + 8;
  }
};

type PropsMundo = Omit<EscenaProps, "alAvanzar" | "alFallar" | "alEsperar"> & {
  /** Los sistemas que ya tienen hechas sus formas. */
  armados: ReadonlySet<SistemaId>;
};
function Mundo({
  encendido,
  intento,
  armados,
  medidor,
  alAvisar,
  alTerminar,
  alPerder,
  ...props
}: PropsMundo) {
  const gl = useThree((estado) => estado.gl);
  const invalidate = useThree((estado) => estado.invalidate);
  const tocables = useRef<Tocables>({});
  const aLaVista = useRef(true);
  const { vista, pieza, reducido } = props;

  useEffect(() => {
    const lienzo = gl.domElement;
    const perder = (evento: Event) => {
      evento.preventDefault();
      alPerder();
    };
    lienzo.addEventListener("webglcontextlost", perder);
    const vigia = new IntersectionObserver((avisos) => {
      // Pueden llegar varios juntos: el último es el que vale
      const { isIntersecting } = avisos[avisos.length - 1];
      aLaVista.current = isIntersecting;
      if (isIntersecting) invalidate();
    });
    vigia.observe(lienzo);
    return () => {
      lienzo.removeEventListener("webglcontextlost", perder);
      vigia.disconnect();
    };
  }, [gl, invalidate, alPerder]);

  // El primer cuadro es el más tardado; el aviso de carga se quita cuando ya se dibujó
  const cuadros = useRef(0);
  useEffect(() => {
    // Llegó un sistema nuevo: hay que prepararlo igual que al principio
    cuadros.current = 0;
    invalidate();
  }, [armados, invalidate]);
  useFrame(({ scene, camera }) => {
    if (cuadros.current > 1) return;
    if (++cuadros.current === 2) {
      // Si pidieron uno que falta, el aviso se queda hasta que llegue
      if (vista === "carro" || armados.has(vista)) alTerminar();
      return;
    }
    // También lo que todavía no se ve, para que entrar a un sistema no se trabe
    gl.compile(scene, camera);
    invalidate();
  });

  return (
    <>
      <color attach="background" args={[FONDO]} />
      <Luces vista={vista} />
      <group dispose={null}>
        <Carro3D
          vista={vista}
          pieza={pieza}
          encendido={encendido}
          intento={intento}
          reducido={reducido}
          armados={armados}
          aLaVista={aLaVista}
          tocables={tocables}
          medidor={medidor}
          alAvisar={alAvisar}
        />
      </group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <shadowMaterial color={COLOR.principal} opacity={0.28} depthWrite={false} />
      </mesh>
      <Camara {...props} tocables={tocables} />
    </>
  );
}

const TOQUE = { pixeles: 8, milisegundos: 500 };

/** El carro en 3D. Este archivo, con todo three, solo se descarga donde se usa. */
export default function Escena({
  alAvanzar,
  alFallar,
  alEsperar,
  alTerminar,
  ...props
}: EscenaProps) {
  /** null mientras se arma el carro, que ya trae el motor. */
  const [armados, setArmados] = useState<ReadonlySet<SistemaId> | null>(null);
  const [mostrado, setMostrado] = useState(false);
  const { mandos, vista } = props;
  /** El sistema que la persona está esperando. */
  const urgente = armados && vista !== "carro" && !armados.has(vista) ? vista : null;

  const mostrar = useCallback(() => {
    setMostrado(true);
    alTerminar();
  }, [alTerminar]);

  useEffect(() => {
    let sigue = true;
    armar(TAREAS, alAvanzar, () => sigue)
      .then(() => sigue && setArmados(new Set<SistemaId>(["motor"])))
      .catch(() => sigue && alFallar());
    return () => {
      sigue = false;
    };
  }, [alAvanzar, alFallar]);

  // Los demás sistemas se arman uno por uno cuando el carro ya se ve. El que la persona espera va
  // primero; lo que ya se hizo de los otros no se pierde
  const siguiente =
    urgente ??
    (mostrado && (Object.keys(TAREAS_DE) as SistemaId[]).find((id) => !armados!.has(id))) ??
    null;
  useEffect(() => {
    if (!siguiente) return;
    if (urgente) alEsperar();
    let sigue = true;
    armar(
      TAREAS_DE[siguiente],
      (parte) => urgente && alAvanzar(parte),
      () => sigue
    )
      .then(() => sigue && setArmados((antes) => new Set([...antes!, siguiente])))
      .catch(() => sigue && alFallar());
    return () => {
      sigue = false;
    };
  }, [siguiente, urgente, alEsperar, alAvanzar, alFallar]);

  // Un dedo o el mouse sobre la escena, desde que baja hasta que sube
  const gesto = useRef<{
    id: number;
    x: number;
    y: number;
    desde: number;
    gira: boolean;
  } | null>(null);

  const bajar = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    gesto.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      desde: e.timeStamp,
      gira: false,
    };
  };
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    if (!e.buttons) {
      // Soltó el mouse afuera de la escena
      gesto.current = null;
      return;
    }
    const [dx, dy] = [e.clientX - g.x, e.clientY - g.y];
    if (!g.gira) {
      if (Math.hypot(dx, dy) < TOQUE.pixeles) return;
      g.gira = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const porPixel = 200 / e.currentTarget.clientWidth;
    // Con el dedo solo se gira: subir y bajar es para recorrer la página
    mandos.current?.arrastrar(dx * porPixel, e.pointerType === "mouse" ? dy * porPixel : 0);
    [g.x, g.y] = [e.clientX, e.clientY];
  };
  const subir = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    gesto.current = null;
    if (!g.gira && e.timeStamp - g.desde < TOQUE.milisegundos)
      mandos.current?.tocar(e.clientX, e.clientY, e.pointerType === "mouse" ? 7 : 16);
  };

  return (
    <div
      className="h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={bajar}
      onPointerMove={mover}
      onPointerUp={subir}
      onPointerCancel={() => (gesto.current = null)}
    >
      {armados && (
        <Canvas
          flat
          shadows="percentage"
          frameloop="demand"
          dpr={[1, matchMedia("(pointer: coarse)").matches ? 1.5 : 2]}
          resize={{ scroll: false }}
          camera={{ near: DISTANCIA - 50, far: DISTANCIA + 70 }}
          gl={async (opciones) => {
            try {
              return new WebGLRenderer({ ...opciones, stencil: true });
            } catch {
              alFallar();
              // Canvas no avisa si esto falla: se le deja esperando y la página pone el video
              return new Promise<WebGLRenderer>(() => {});
            }
          }}
        >
          <Mundo {...props} armados={armados} alTerminar={mostrar} />
        </Canvas>
      )}
    </div>
  );
}
