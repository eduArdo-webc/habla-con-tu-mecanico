import { useMemo } from "react";
import {
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import { unir } from "../frenos/formas.ts";
import { Pieza } from "../frenos/Pieza.tsx";
import { COLOR } from "../tema.ts";
import * as formas from "./carroceria.ts";
import { EnParte, MASCARAS } from "./Pintura.tsx";

/** Cristal de juguete: casi invisible de frente y más marcado donde la superficie se va de lado. */
const cristal = (centro: number, orilla: number, tinte: string, mezcla = 0.2) => {
  const material = new MeshStandardMaterial({
    color: COLOR.blanco,
    roughness: 0.4,
    transparent: true,
    depthWrite: false,
    ...MASCARAS.respeta,
  });
  material.onBeforeCompile = (sombreador) => {
    sombreador.uniforms.tinte = { value: new Color(tinte) };
    sombreador.fragmentShader = `uniform vec3 tinte;\n${sombreador.fragmentShader}`.replace(
      "#include <opaque_fragment>",
      `float canto = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.1);
      outgoingLight = mix(outgoingLight, tinte, mix(${mezcla.toFixed(3)}, 1.0, canto));
      diffuseColor.a = mix(${centro.toFixed(3)}, ${orilla.toFixed(3)}, canto);
      #include <opaque_fragment>`
    );
  };
  material.customProgramCacheKey = () => `${centro} ${orilla} ${mezcla}`;
  return material;
};

const ORILLA = "#8A75CC"; // entre "corte" y "liquido": dibuja la silueta

const GRUESO = 0.13;
/** La misma forma, un poco más grande: por detrás del carro solo asoma su orilla. */
const inflar = (g: BufferGeometry) => {
  const grande = g.clone();
  const p = grande.getAttribute("position");
  const n = grande.getAttribute("normal");
  for (let i = 0; i < p.count; i++)
    p.setXYZ(
      i,
      p.getX(i) + n.getX(i) * GRUESO,
      p.getY(i) + n.getY(i) * GRUESO,
      p.getZ(i) + n.getZ(i) * GRUESO
    );
  return grande;
};

let abiertas: ReturnType<typeof hacerAbiertas> | undefined;
/** La carrocería con el cofre levantado. */
const hacerAbiertas = () => {
  const cuerpo = formas.geometriaSinCofre();
  return { cuerpo, contorno: inflar(cuerpo), cofre: formas.geometriaCofre() };
};
const APERTURA = (58 * Math.PI) / 180;

let hechas: ReturnType<typeof hacer> | undefined;
const hacer = () => {
  const cuerpo = formas.geometriaCarroceria();
  return {
    cuerpo,
    contorno: inflar(cuerpo),
    vidrios: unir(...formas.partesVidrios()),
    faros: unir(...formas.partesFaros()),
    parrilla: unir(...formas.partesParrilla()),
    calaveras: unir(...formas.partesCalaveras()),
    rayas: unir(...formas.partesRayas()),
    espejos: unir(...formas.partesEspejos()),
  };
};

type Props = {
  /** 1: carro pintado. 0: solo queda el cristal transparente. */
  pintura?: number;
  /** Con el cofre levantado. Solo para el carro transparente. */
  abierto?: boolean;
  /** Qué tanto se ven las micas de los faros en el carro transparente. */
  faros?: number;
};

/** Carrocería: pintada, transparente o pasando de una a otra. */
export const Carroceria: React.FC<Props> = ({ pintura = 0, abierto = false, faros = 1 }) => {
  const f = useMemo(() => (hechas ??= hacer()), []);
  const { cuerpo, contorno } = useMemo(
    () => (abierto ? (abiertas ??= hacerAbiertas()) : f),
    [abierto, f]
  );
  const m = useMemo(
    () => ({
      // Primero se marca dónde está la superficie; así solo se ve la cara de enfrente del cristal
      tapa: new MeshBasicMaterial({ colorWrite: false, transparent: true }),
      cuerpo: cristal(0.1, 0.9, ORILLA),
      vidrio: cristal(0.68, 0.92, COLOR.liquido, 0.92),
      cofre: Object.assign(cristal(0.4, 0.9, ORILLA, 0.45), { side: DoubleSide }),
      faro: cristal(0.8, 0.95, ORILLA, 0.1),
      // Va después de la carrocería: así no se ven las rayas del otro lado
      raya: new MeshBasicMaterial({
        color: ORILLA,
        transparent: true,
        opacity: 0.6,
        ...MASCARAS.respeta,
      }),
      contorno: new MeshBasicMaterial({
        color: COLOR.liquido,
        side: BackSide,
        transparent: true,
        ...MASCARAS.respeta,
      }),
      // Paredes de adentro y piso: fondo claro para que se distingan los sistemas
      fondo: new MeshStandardMaterial({
        color: "#7D7592",
        emissive: "#C9BCEB",
        emissiveIntensity: 0.72,
        roughness: 0.8,
        side: BackSide,
        ...MASCARAS.respeta,
      }),
    }),
    []
  );
  return (
    <>
      <EnParte desde={0} hasta={pintura}>
        <Pieza geometry={f.cuerpo} color={COLOR.corte} aspereza={0.42} />
        <Pieza geometry={f.vidrios} color={COLOR.principalFuerte} aspereza={0.25} />
        <Pieza geometry={f.faros} color={COLOR.blanco} aspereza={0.3} />
        <Pieza geometry={f.parrilla} color={COLOR.principalFuerte} />
        <Pieza geometry={f.calaveras} color={COLOR.liquido} />
        <Pieza geometry={f.rayas} color={COLOR.liquido} />
        <Pieza geometry={f.espejos} color={COLOR.corte} aspereza={0.42} />
      </EnParte>
      <EnParte desde={pintura} hasta={1}>
        <mesh geometry={cuerpo} material={m.fondo} receiveShadow />
        <mesh geometry={cuerpo} material={m.tapa} renderOrder={1} />
        <mesh geometry={contorno} material={m.contorno} renderOrder={2} />
        <mesh geometry={cuerpo} material={m.cuerpo} renderOrder={2} />
        {abierto && abiertas ? (
          <group position={formas.BISAGRA} rotation-z={APERTURA}>
            <mesh geometry={abiertas.cofre} material={m.cofre} renderOrder={3} />
          </group>
        ) : null}
        <mesh geometry={f.vidrios} material={m.vidrio} renderOrder={3} />
        <mesh geometry={f.calaveras} material={m.vidrio} renderOrder={3} />
        <mesh geometry={f.parrilla} material={m.vidrio} renderOrder={3} />
        <EnParte desde={0} hasta={pintura + (1 - pintura) * faros}>
          <mesh geometry={f.faros} material={m.faro} renderOrder={3} />
        </EnParte>
        <mesh geometry={f.espejos} material={m.vidrio} renderOrder={3} />
        <mesh geometry={f.rayas} material={m.raya} renderOrder={4} />
      </EnParte>
    </>
  );
};
