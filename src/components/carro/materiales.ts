import {
  BackSide,
  Color,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NotEqualStencilFunc,
  ReplaceStencilOp,
} from "three";
import { APAGADO, COLOR, ENCENDIDO, PINTURA, unaVez, type Paleta } from "./piezas";

/**
 * El motor se dibuja primero y deja una marca donde se ve. Con ella, lo que va enfrente (el cristal
 * del carro, las llantas) sabe dónde no debe taparlo. Entre sus propias piezas sí se tapan.
 */
const MARCA = { stencilWrite: true, stencilRef: 1 } as const;
const MASCARAS = {
  pone: { ...MARCA, stencilZPass: ReplaceStencilOp },
  respeta: { ...MARCA, stencilFunc: NotEqualStencilFunc },
  ninguna: {},
} as const;
export type Mascara = keyof typeof MASCARAS;
/** En qué turno se dibuja cada cosa. Tiene que ser este orden para que sirvan las marcas. */
export const TURNO: Record<Mascara, number> = { pone: -2, respeta: -1, ninguna: 0 };

/** La pieza elegida: los tonos claros pasan a petróleo para que se distinga de lo apagado. */
export const ELEGIDA: Paleta = { ...ENCENDIDO, detalle: COLOR.liquido };
/** El aceite va del color de los líquidos del curso; si no, se pierde contra el cárter. */
export const CON_ACEITE: Paleta = { ...ENCENDIDO, hule: COLOR.liquido };
/** Pistones y bielas sin nada elegido: claros, para que se vean moverse dentro del bloque. */
export const EN_EL_CORTE: Paleta = { ...ENCENDIDO, cuerpo: COLOR.corte, oscuro: COLOR.liquido };
/** Las marcas que caminan por las mangueras y los cables: blancas, para distinguirse del petróleo. */
export const CON_MARCAS: Paleta = { ...ENCENDIDO, detalle: COLOR.blanco };
export { APAGADO, ENCENDIDO };

const hechos = new Map<string, MeshStandardMaterial>();
/** Material mate de un color. Se comparte entre todas las piezas que lo usan. */
export const mate = (color: string, aspereza: number, mascara: Mascara) => {
  const clave = `${color} ${aspereza} ${mascara}`;
  let material = hechos.get(clave);
  if (!material) {
    material = new MeshStandardMaterial({ color, roughness: aspereza, ...MASCARAS[mascara] });
    hechos.set(clave, material);
  }
  return material;
};

const [LUZ, SIN_LUZ] = [new Color("#FFF6E8"), new Color(APAGADO.oscuro)]; // blanco cálido y petróleo claro
/** Los focos: dan luz, así que se ven igual de claros por todos lados. */
export const foco = unaVez(
  () => new MeshStandardMaterial({ color: COLOR.blanco, roughness: 0.4, ...MASCARAS.pone })
);
/** Qué tanto alumbran los focos, de 0 a 1. */
export const alumbrar = (brillo: number) => {
  foco()
    .color.copy(SIN_LUZ)
    .multiplyScalar(1 - brillo);
  foco().emissive.copy(LUZ).multiplyScalar(brillo);
};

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

const ORILLA = "#5FA3B5"; // entre "corte" y "liquido": dibuja la silueta

/** El carro transparente. */
export const cristales = unaVez(() => ({
  // Paredes de adentro y piso: fondo claro para que se distinga el sistema
  fondo: new MeshStandardMaterial({
    color: "#6F8C95",
    emissive: "#BCDDE6",
    emissiveIntensity: 0.72,
    roughness: 0.8,
    side: BackSide,
    ...MASCARAS.respeta,
  }),
  // Marca dónde está la superficie; así solo se ve la cara de enfrente del cristal
  tapa: new MeshBasicMaterial({ colorWrite: false, transparent: true }),
  // El contorno no tiene normales: va de un solo color y por su cara de atrás
  contorno: new MeshBasicMaterial({
    color: COLOR.liquido,
    side: BackSide,
    transparent: true,
    ...MASCARAS.respeta,
  }),
  cuerpo: cristal(0.1, 0.9, ORILLA),
  vidrio: cristal(0.68, 0.92, COLOR.liquido, 0.92),
  faro: cristal(0.8, 0.95, ORILLA, 0.1),
  raya: new MeshBasicMaterial({
    color: ORILLA,
    transparent: true,
    opacity: 0.6,
    ...MASCARAS.respeta,
  }),
}));

type PartePintada = keyof typeof PINTURA;
export const PARTES_PINTADAS = Object.keys(PINTURA) as PartePintada[];
/** La pintura del carro. Se desvanece encima del carro transparente cambiando su opacidad. */
export const pinturas = unaVez(
  () =>
    Object.fromEntries(
      PARTES_PINTADAS.map((parte) => [
        parte,
        new MeshStandardMaterial({
          color: PINTURA[parte].color,
          roughness: PINTURA[parte].aspereza ?? 0.5,
          transparent: true,
        }),
      ])
    ) as Record<PartePintada, MeshStandardMaterial>
);
