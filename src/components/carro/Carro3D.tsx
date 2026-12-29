import { memo, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, type Group, type Object3D } from "three";
import type { PiezaId, SistemaId, Vista } from "./contenido";
import {
  alumbrar,
  APAGADO,
  CON_ACEITE,
  CON_MARCAS,
  cristales,
  ELEGIDA,
  EN_EL_CORTE,
  ENCENDIDO,
  foco,
  mate,
  PARTES_PINTADAS,
  pinturas,
  TURNO,
  type Mascara,
} from "./materiales";
import {
  CARROCERIA,
  DE_LLANTA,
  LLANTA_3D,
  LUGAR_MOTOR,
  LUGARES_LLANTAS,
  MOTOR,
  RUEDA,
  VECINOS,
  type Paleta,
  type Trozo,
} from "./piezas";
import { LLANTA_ESCONDIDA } from "./piezas/frenos";
import type { LugarEnCarro } from "./piezas/partes";
import { armarMaquinas, MOTOR_QUIETO, type Aviso, type Maquina, type ParteViva } from "./sistemas";

const DESVANECER = 0.35; // segundos para quitar o poner la pintura
/** Lo más que avanza el movimiento en un cuadro, aunque la página se haya quedado parada. */
export const PASO_MAXIMO = 0.05;

// ---- Lugares ----

const DE_FRENTE = new Vector3(1, 0, 0);
const direccion = new Vector3();
/** Pone una pieza en su lugar, sin dejar nada del lugar en el que estaba. */
const poner = (grupo: Object3D, { en, giro, eje = "z", hacia, escala }: LugarEnCarro) => {
  grupo.position.set(...en);
  if (hacia) grupo.quaternion.setFromUnitVectors(DE_FRENTE, direccion.set(...hacia));
  else grupo.rotation.set(eje === "x" ? giro : 0, eje === "y" ? giro : 0, eje === "z" ? giro : 0);
  if (escala) grupo.scale.set(...escala);
  else grupo.scale.set(1, 1, 1);
};
const ponerTodos = (grupo: Group, lugares: readonly LugarEnCarro[]) =>
  lugares.forEach((lugar, i) => poner(grupo.children[i], lugar));

// ---- Dibujos ----

/** No es del carro, sino del piso: las llantas y la carrocería sí lo tapan. */
const TOPE_DEL_PISO = "tope del piso";

type PropsDibujo = {
  trozos: Trozo[];
  paleta: Paleta;
  mascara: Mascara;
  sombra?: boolean;
  /** Si le caen las sombras de lo demás. */
  recibe?: boolean;
  /** Los focos: su color lo da `alumbrar` y no la paleta. */
  luz?: boolean;
};
function Dibujo({
  trozos,
  paleta,
  mascara,
  sombra = false,
  recibe = true,
  luz = false,
}: PropsDibujo) {
  return trozos.map(({ forma, pincel }) => (
    <mesh
      key={forma.uuid}
      geometry={forma}
      material={luz ? foco() : mate(paleta[pincel], pincel === "hule" ? 0.8 : 0.5, mascara)}
      renderOrder={TURNO[mascara]}
      castShadow={sombra}
      receiveShadow={recibe}
    />
  ));
}

/** Los grupos de las partes que se mueven, para acomodarlos en cada cuadro. */
type Moviles = Map<object, Group>;

type PropsParte = Pick<PropsDibujo, "paleta" | "mascara"> & {
  parte: Pick<ParteViva, "nombre" | "trozos" | "mueve" | "brillo">;
  /** Dónde va al principio. Se lee una sola vez: después la mueve la escena. */
  lugares: () => readonly LugarEnCarro[];
  moviles: Moviles;
};
/** Una parte, dibujada en todos sus lugares. */
function ParteEnCarro({ parte, lugares, moviles, paleta, mascara }: PropsParte) {
  const grupo = useRef<Group>(null);
  const [cuantos] = useState(() => lugares().length);

  useLayoutEffect(() => {
    ponerTodos(grupo.current!, lugares());
    if (!parte.mueve) return;
    moviles.set(parte, grupo.current!);
    return () => void moviles.delete(parte);
    // Los lugares del principio no cambian, aunque la función sí
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parte, moviles]);

  return (
    <group ref={grupo}>
      {Array.from({ length: cuantos }, (_, i) => (
        <group key={i}>
          <Dibujo
            trozos={parte.trozos()}
            paleta={paleta}
            mascara={mascara}
            // Lo que se mueve no hace sombra: así no hay que recalcularla en cada cuadro
            sombra={!parte.mueve}
            // El tope pasa por debajo de sombras que están quietas: se le verían pintadas
            recibe={parte.nombre !== TOPE_DEL_PISO}
            luz={parte.brillo !== undefined}
          />
        </group>
      ))}
    </group>
  );
}

/** Partes con sus propios colores: sin nada elegido, cuando eligen su pieza y cuando eligen otra. */
type Propios = { suelta: Paleta; elegida?: Paleta; otra?: Paleta };
const LIQUIDO: Propios = { suelta: CON_ACEITE, elegida: CON_ACEITE };
/** Al elegir el anticongelante, lo demás queda pálido: ahí se distingue mejor su petróleo. */
const ANTICONGELANTE: Propios = { suelta: CON_MARCAS };
/** La energía se sigue viendo aunque elijan una pieza. */
const ENERGIA: Propios = { suelta: CON_MARCAS, otra: CON_MARCAS };
const PROPIOS: Record<string, Propios> = {
  pistón: { suelta: EN_EL_CORTE },
  biela: { suelta: EN_EL_CORTE },
  aceite: LIQUIDO,
  "líquido del maestro": LIQUIDO,
  "líquido del cáliper": LIQUIDO,
  "ficha de líquido": { suelta: ENCENDIDO, elegida: ENCENDIDO },
  "anticongelante en las mangueras": ANTICONGELANTE,
  "anticongelante en el radiador": ANTICONGELANTE,
  "energía a los faros": ENERGIA,
  "energía del alternador": ENERGIA,
  [TOPE_DEL_PISO]: { suelta: APAGADO },
};
/** Color de una parte del sistema que se está viendo. */
const colorDe = (pieza: string, parte: string, elegida: PiezaId | null): Paleta => {
  const propios = PROPIOS[parte];
  if (!elegida) return propios?.suelta ?? ENCENDIDO;
  return pieza === elegida ? (propios?.elegida ?? ELEGIDA) : (propios?.otra ?? APAGADO);
};

const DEL_MOTOR = Object.entries(MOTOR);
const DE_JUNTO = Object.entries(VECINOS);
/** Los sistemas que traen su versión de algo que va atornillado al motor. */
const SU_PROPIO: Partial<Record<SistemaId, keyof typeof VECINOS>> = {
  electrico: "alternador",
  caja: "cajaVelocidades",
};
type PropsMotor = {
  /** Falso cuando solo acompaña a otro sistema: va pálido y no tapa nada. */
  encendido: boolean;
  elegida: PiezaId | null;
  /** Lo que no se dibuja, porque el sistema que se está viendo trae el suyo. */
  sin: keyof typeof VECINOS | null;
  moviles: Moviles;
  motor: (grupo: Group | null) => void;
};
/** El motor y lo que lleva atornillado. Cada pieza va en un grupo con su nombre. */
const MotorEnCarro = memo(function MotorEnCarro({
  encendido,
  elegida,
  sin,
  moviles,
  motor,
}: PropsMotor) {
  const dibujar = ([nombre, partes]: (typeof DEL_MOTOR)[number] | (typeof DE_JUNTO)[number]) => {
    const suyo = encendido && nombre in MOTOR;
    return (
      <group key={nombre} name={nombre} visible={nombre !== sin}>
        {partes.map((parte) => (
          <ParteEnCarro
            key={parte.nombre}
            parte={parte}
            lugares={() => parte.lugares(MOTOR_QUIETO)}
            moviles={moviles}
            paleta={suyo ? colorDe(nombre, parte.nombre, elegida) : APAGADO}
            mascara={suyo ? "pone" : "respeta"}
          />
        ))}
      </group>
    );
  };
  return (
    <group position={LUGAR_MOTOR}>
      <group ref={motor}>{DEL_MOTOR.map(dibujar)}</group>
      {DE_JUNTO.map(dibujar)}
    </group>
  );
});

type PropsSistema = {
  maquina: Maquina;
  aLaVista: boolean;
  elegida: PiezaId | null;
  moviles: Moviles;
  grupo: (grupo: Group | null) => void;
};
/** Las piezas de los demás sistemas. Se dejan armadas y escondidas para que el cambio no se trabe. */
const SistemaEnCarro = memo(function SistemaEnCarro({
  maquina,
  aLaVista,
  elegida,
  moviles,
  grupo,
}: PropsSistema) {
  return (
    <group ref={grupo} visible={aLaVista}>
      {maquina.piezas.map(([nombre, partes]) => (
        <group key={nombre} name={nombre}>
          {partes.map((parte) => (
            <ParteEnCarro
              key={parte.nombre}
              parte={parte}
              lugares={parte.lugares}
              moviles={moviles}
              paleta={colorDe(nombre, parte.nombre, elegida)}
              mascara={parte.nombre === TOPE_DEL_PISO ? "respeta" : "pone"}
            />
          ))}
        </group>
      ))}
    </group>
  );
});

// ---- El carro ----

/** Lo que la persona puede tocar en cada vista. Cada pieza lleva su nombre en `name`. */
export type Tocables = Partial<Record<Vista, Group | null>>;
/** Nombre del grupo de cada llanta. */
export const NOMBRE_LLANTA = "llanta";

type Props = {
  vista: Vista;
  pieza: PiezaId | null;
  encendido: boolean;
  /** Cada vez que cambia, el sistema regresa a como estaba al principio. */
  intento: number;
  reducido: boolean;
  /** Los sistemas que ya tienen hechas sus formas. */
  armados: ReadonlySet<SistemaId>;
  /** Si la escena está a la vista. Si no, el movimiento espera. */
  aLaVista: RefObject<boolean>;
  tocables: RefObject<Tocables>;
  /** Aquí se dice la carga de la batería, de 0 a 1, cada vez que cambia. */
  medidor: RefObject<((carga: number) => void) | null>;
  alAvisar: (aviso: Aviso) => void;
};

/** El carro completo: pintado, o transparente con un sistema a la vista. */
export function Carro3D({
  vista,
  pieza,
  encendido,
  intento,
  reducido,
  armados,
  aLaVista,
  tocables,
  medidor,
  alAvisar,
}: Props) {
  const gl = useThree((estado) => estado.gl);
  const invalidate = useThree((estado) => estado.invalidate);
  const adentro = useRef<Group>(null);
  const afuera = useRef<Group>(null);
  const carroceria = useRef<Group>(null);
  const llantas = useRef<Group>(null);
  const [maquinas] = useState(armarMaquinas);
  const [moviles] = useState<Moviles>(() => new Map());
  // Funciones que no cambian: así cada sistema solo se vuelve a dibujar cuando le toca
  const [guardar] = useState(() => {
    const en = (id: Vista) => (grupo: Group | null) => void (tocables.current[id] = grupo);
    return {
      carro: en("carro"),
      motor: en("motor"),
      enfriamiento: en("enfriamiento"),
      electrico: en("electrico"),
      suspension: en("suspension"),
      frenos: en("frenos"),
      caja: en("caja"),
    } satisfies Record<Vista, unknown>;
  });
  const pintura = useRef<number | null>(null); // 1: pintado. 0: transparente
  const vidrio = cristales();
  const color = pinturas();

  const pintado = vista === "carro";
  // Mientras la pintura vuelve a cubrir el carro, abajo se sigue viendo el último sistema
  const [sistema, setSistema] = useState<SistemaId>(pintado ? "motor" : vista);
  if (!pintado && vista !== sistema) setSistema(vista);
  const maquina = maquinas[sistema];
  const listo = armados.has(sistema);

  /** Pone todo donde dice el sistema que se está viendo. */
  const acomodar = () => {
    const { motor = MOTOR_QUIETO, llanta, carroceria: sube = 0, carga } = maquina.enElCarro();
    for (const [, partes] of [...DEL_MOTOR, ...DE_JUNTO])
      for (const parte of partes) {
        const grupo = moviles.get(parte);
        if (grupo) ponerTodos(grupo, parte.lugares(motor));
      }
    for (const [, partes] of maquina.piezas)
      for (const parte of partes) {
        const grupo = moviles.get(parte);
        if (grupo) ponerTodos(grupo, parte.lugares());
        if (parte.brillo) alumbrar(parte.brillo());
      }
    carroceria.current!.position.y = sube;
    LUGARES_LLANTAS.forEach(({ en: [x, y] }, i) => {
      const grupo = llantas.current!.children[i];
      grupo.position.y = y + (x === RUEDA.adelante ? (llanta?.sube ?? 0) : 0);
      grupo.rotation.z = llanta?.gira ?? 0;
    });
    if (carga !== undefined) medidor.current?.(carga);
  };

  // Al cambiar de vista todo empieza desde el principio
  useLayoutEffect(() => {
    maquina.reiniciar();
    acomodar();
    gl.shadowMap.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vista, intento, listo]);
  // Prender o apagar no cambia ningún dibujo por sí solo: hay que pedir el cuadro que lo empieza
  useEffect(() => invalidate(), [vista, encendido, intento, listo, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, PASO_MAXIMO);

    const meta = pintado ? 1 : 0;
    const antes = pintura.current;
    if (antes !== meta) {
      const cambio = Math.sign(meta - (antes ?? meta)) * (dt / DESVANECER);
      const ahora = antes === null || reducido ? meta : Math.min(1, Math.max(0, antes + cambio));
      pintura.current = ahora;
      for (const material of Object.values(color)) material.opacity = ahora;
      const [dentro, fuera] = [adentro.current!, afuera.current!];
      // Las sombras se vuelven a calcular solo cuando algo aparece o desaparece
      if (antes === null || dentro.visible !== ahora < 1 || fuera.visible !== ahora > 0)
        gl.shadowMap.needsUpdate = true;
      dentro.visible = ahora < 1;
      fuera.visible = ahora > 0;
      if (ahora !== meta) invalidate();
    }

    if (!listo || maquina.quieto(encendido) || !aLaVista.current) return;
    maquina.avanzar(encendido, dt, reducido);
    acomodar();
    const { aviso } = maquina.enElCarro();
    if (aviso) alAvisar(aviso);
    invalidate();
  });

  return (
    <>
      <group ref={adentro}>
        <group ref={carroceria}>
          <MotorEnCarro
            encendido={sistema === "motor"}
            elegida={sistema === "motor" ? pieza : null}
            sin={SU_PROPIO[sistema] ?? null}
            moviles={moviles}
            motor={guardar.motor}
          />
          <mesh geometry={CARROCERIA.cuerpo()} material={vidrio.fondo} />
          <mesh geometry={CARROCERIA.cuerpo()} material={vidrio.tapa} renderOrder={1} />
          <mesh geometry={CARROCERIA.contorno()} material={vidrio.contorno} renderOrder={2} />
          <mesh geometry={CARROCERIA.cuerpo()} material={vidrio.cuerpo} renderOrder={2} />
          {(["vidrios", "calaveras", "parrilla", "espejos"] as const).map((parte) => (
            <mesh
              key={parte}
              geometry={CARROCERIA[parte]()}
              material={vidrio.vidrio}
              renderOrder={3}
            />
          ))}
          <mesh geometry={CARROCERIA.faros()} material={vidrio.faro} renderOrder={3} />
          <mesh geometry={CARROCERIA.rayas()} material={vidrio.raya} renderOrder={4} />
        </group>
        {(Object.keys(maquinas) as SistemaId[]).map(
          (id) =>
            id !== "motor" &&
            armados.has(id) && (
              <SistemaEnCarro
                key={id}
                maquina={maquinas[id]}
                aLaVista={id === sistema}
                elegida={id === sistema ? pieza : null}
                moviles={moviles}
                grupo={guardar[id]}
              />
            )
        )}
      </group>

      <group ref={guardar.carro}>
        <group ref={afuera}>
          {PARTES_PINTADAS.map((parte) => (
            <mesh
              key={parte}
              geometry={CARROCERIA[parte]()}
              material={color[parte]}
              renderOrder={parte === "cuerpo" ? 5 : 6}
              castShadow={pintado && parte !== "rayas"}
              receiveShadow
            />
          ))}
        </group>
        <group ref={llantas}>
          {LUGARES_LLANTAS.map((lugar) => (
            <group
              key={lugar.en.join()}
              name={NOMBRE_LLANTA}
              position={lugar.en}
              scale-z={lugar.espejo}
              visible={pintado || sistema !== "frenos" || lugar !== LLANTA_ESCONDIDA}
            >
              {[LLANTA_3D.hule, LLANTA_3D.rin].map((trozos, i) => (
                <Dibujo
                  key={i}
                  trozos={trozos()}
                  paleta={pintado ? DE_LLANTA : APAGADO}
                  mascara={pintado ? "ninguna" : "respeta"}
                  sombra
                />
              ))}
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
