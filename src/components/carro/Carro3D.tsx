import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import type { PiezaId } from "./contenido";
import {
  APAGADO,
  CON_ACEITE,
  cristales,
  ELEGIDA,
  EN_EL_CORTE,
  ENCENDIDO,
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
  VECINOS,
  type Paleta,
  type Parte,
  type Trozo,
} from "./piezas";

const VUELTAS_POR_SEGUNDO = 0.7;
const ARRANQUE = 0.6; // segundos que tarda en agarrar su paso, o en detenerse
const DESVANECER = 0.35; // segundos para quitar o poner la pintura
/** Lo más que avanza el movimiento en un cuadro, aunque la página se haya quedado parada. */
export const PASO_MAXIMO = 0.05;

type PropsDibujo = { trozos: Trozo[]; paleta: Paleta; mascara: Mascara; sombra?: boolean };
function Dibujo({ trozos, paleta, mascara, sombra = false }: PropsDibujo) {
  return trozos.map(({ forma, pincel }) => (
    <mesh
      key={forma.uuid}
      geometry={forma}
      material={mate(paleta[pincel], pincel === "hule" ? 0.8 : 0.5, mascara)}
      renderOrder={TURNO[mascara]}
      castShadow={sombra}
      receiveShadow
    />
  ));
}

type Pieza = [nombre: string, partes: readonly Parte[]];
const DEL_MOTOR: Pieza[] = Object.entries(MOTOR);
const DE_JUNTO: Pieza[] = Object.entries(VECINOS);
/** Quieto se queda en un punto donde los dos pistones van a distinta altura. */
const ANGULO_INICIAL = 0.6;

const pintarParte = (pieza: string, nombre: string, elegida: PiezaId | null) => {
  if (pieza in VECINOS) return { paleta: APAGADO, mascara: "respeta" } as const;
  if (elegida && pieza !== elegida) return { paleta: APAGADO, mascara: "pone" } as const;
  if (nombre === "aceite") return { paleta: CON_ACEITE, mascara: "pone" } as const;
  if (!elegida && pieza === "pistones") return { paleta: EN_EL_CORTE, mascara: "pone" } as const;
  return { paleta: elegida ? ELEGIDA : ENCENDIDO, mascara: "pone" } as const;
};

type Props = {
  pintado: boolean;
  pieza: PiezaId | null;
  encendido: boolean;
  reducido: boolean;
  /** Si la escena está a la vista. Si no, el motor espera. */
  aLaVista: RefObject<boolean>;
  /** Para saber qué tocó la persona. Cada pieza del motor lleva su nombre en `name`. */
  carro: RefObject<Group | null>;
  motor: RefObject<Group | null>;
};

/** El carro completo: pintado, o transparente con el motor a la vista. */
export function Carro3D({ pintado, pieza, encendido, reducido, aLaVista, carro, motor }: Props) {
  const gl = useThree((estado) => estado.gl);
  const invalidate = useThree((estado) => estado.invalidate);
  const adentro = useRef<Group>(null);
  const afuera = useRef<Group>(null);
  const moviles = useRef(new Map<Parte, Group>());
  const marcha = useRef({ angulo: ANGULO_INICIAL, velocidad: 0 });
  const pintura = useRef<number | null>(null); // 1: pintado. 0: transparente
  const vidrio = cristales();
  const color = pinturas();

  // Encender o apagar no cambia ningún dibujo por sí solo: hay que pedir el cuadro que lo empieza
  useEffect(() => invalidate(), [pintado, encendido, invalidate]);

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

    const m = marcha.current;
    const rapidez = encendido ? 1 : 0;
    if (m.velocidad === rapidez && rapidez === 0) return;
    if (!aLaVista.current) return;
    const falta = rapidez - m.velocidad;
    m.velocidad = reducido
      ? rapidez
      : m.velocidad + Math.sign(falta) * Math.min(Math.abs(falta), dt / ARRANQUE);
    m.angulo += m.velocidad * dt * VUELTAS_POR_SEGUNDO * 2 * Math.PI;
    for (const [parte, grupo] of moviles.current)
      parte.lugares(m.angulo).forEach(({ en, giro }, i) => {
        grupo.children[i].position.set(en[0], en[1], en[2]);
        grupo.children[i].rotation.z = giro;
      });
    invalidate();
  });

  // Estos lugares se calculan una vez y nunca cambian: después solo los mueve useFrame
  const inicio = useMemo(
    () =>
      new Map(
        [...DEL_MOTOR, ...DE_JUNTO].flatMap(([, partes]) =>
          partes.map((parte) => [parte, parte.lugares(ANGULO_INICIAL)])
        )
      ),
    []
  );

  const dibujar = ([nombre, partes]: Pieza) => (
    <group key={nombre} name={nombre}>
      {partes.map((parte) => (
        <group
          key={parte.nombre}
          ref={(grupo) => {
            if (!grupo || !parte.mueve) return;
            const lista = moviles.current;
            lista.set(parte, grupo);
            return () => void lista.delete(parte);
          }}
        >
          {inicio.get(parte)!.map(({ en, giro }, i) => (
            <group key={i} position={en} rotation-z={giro}>
              <Dibujo
                trozos={parte.trozos()}
                {...pintarParte(nombre, parte.nombre, pieza)}
                // Lo que gira no hace sombra: así no hay que recalcularla en cada cuadro
                sombra={!parte.mueve}
              />
            </group>
          ))}
        </group>
      ))}
    </group>
  );

  return (
    <>
      <group ref={adentro}>
        <group position={LUGAR_MOTOR}>
          <group ref={motor}>{DEL_MOTOR.map(dibujar)}</group>
          {DE_JUNTO.map(dibujar)}
        </group>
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

      <group ref={carro}>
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
        {LUGARES_LLANTAS.map(({ en, espejo }) => (
          <group key={en.join()} position={en} scale-z={espejo}>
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
    </>
  );
}
