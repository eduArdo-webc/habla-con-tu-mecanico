import { Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import { CABLE_ALTERNADOR, BORNES } from "../carro/chasis.ts";
import { barra, caja, capsula, cilZ, haciaY, manguera, type Punto } from "../carro/piezas.ts";
import { tornear } from "../frenos/formas.ts";

/**
 * Multímetro de aguja. Su cara mira a +Z y su centro es el origen. No lleva números: la aguja
 * solo dice que hay lectura.
 */
export const partesCuerpo = () => [caja([-1.55, 1.55], [-2.3, 2.3], [-0.42, 0.3], 0.26)];
export const partesFunda = () => [
  caja([-1.68, 1.68], [1.75, 2.42], [-0.48, 0.2], 0.24),
  caja([-1.68, 1.68], [-2.42, -1.75], [-0.48, 0.2], 0.24),
];
export const partesCaratula = () => [caja([-1.25, 1.25], [0.2, 1.95], [0.2, 0.36], 0.07)];

/** Centro de giro de la aguja y su recorrido, en radianes a cada lado de la vertical. */
export const AGUJA = { y: 0.45, largo: 1.12, abre: 0.85 } as const;
export const partesEscala = () =>
  Array.from({ length: 9 }, (_, i) => {
    const larga = i % 4 === 0;
    return capsula(0.045, larga ? 0.3 : 0.2)
      .rotateZ(Math.PI / 2)
      .translate(0, 1.27, 0.37)
      .rotateZ(AGUJA.abre * (1 - i / 4))
      .translate(0, AGUJA.y, 0);
  });
export const partesAguja = () => [
  barra([0, 0, 0.42], [0, AGUJA.largo, 0.42], 0.045),
  cilZ(0.16, [0.34, 0.5], [0, 0], 0.03),
];
/** Perilla y su marca. */
export const partesPerilla = () => [cilZ(0.72, [0.28, 0.52], [0, -0.72], 0.06)];
export const partesMarca = () => [caja([-0.07, 0.07], [-0.6, -0.12], [0.5, 0.58], 0.03)];

/** Enchufes de donde salen los dos cables: el de la izquierda y el de la derecha. */
export const ENCHUFES: Punto[] = [
  [-0.75, -1.95, 0.34],
  [0.75, -1.95, 0.34],
];
export const partesEnchufes = () => ENCHUFES.map(([x, y]) => cilZ(0.2, [0.26, 0.5], [x, y], 0.03));

/** Punta de prueba: toca en el origen y su mango sube por Y. */
export const PUNTA = { largo: 2.3 } as const;
export const partesMango = (): BufferGeometry[] => [
  haciaY(
    tornear(
      [
        [0.5, 0],
        [0.5, 0.12, 0.03],
        [0.62, 0.27, 0.03],
        [0.72, 0.27, 0.03],
        [0.8, 0.17, 0.03],
        [PUNTA.largo, 0.15, 0.06],
        [PUNTA.largo, 0],
      ],
      40
    )
  ),
];
export const partesMetalPunta = () => [
  haciaY(
    tornear(
      [
        [0, 0],
        [0.14, 0.05],
        [0.55, 0.05],
        [0.55, 0],
      ],
      20
    )
  ),
];
export const geometriaCable = (puntos: readonly Punto[]) => manguera(puntos, 0.085);

// ---- Dónde tocan las puntas ----

type Toque = { en: Punto; mango: Punto };
const [X0, Y0, Z0] = CABLE_ALTERNADOR[0];
const ARRIBA_BORNE = 8.22;
/** Primero la punta que va al borne negativo o a la carcasa; luego la que va al positivo. */
export const TOQUES: Record<"bateria" | "alternador", [Toque, Toque]> = {
  bateria: [
    { en: [BORNES.menos[0], ARRIBA_BORNE, BORNES.menos[1]], mango: [-0.5, 1, 1.1] },
    { en: [BORNES.mas[0], ARRIBA_BORNE, BORNES.mas[1]], mango: [0.9, 1, -0.5] },
  ],
  alternador: [
    { en: [X0 + 0.26, Y0 + 0.364, Z0 + 1.15], mango: [0.45, 1, 0.55] },
    { en: [X0 + 0.1, Y0 + 0.03, Z0], mango: [0.75, 1, -0.35] },
  ],
};

// ---- Cómo se acomoda en la escena ----

/** Parado en la base, delante del carro y volteado hacia la cámara. */
export const LUGAR = { en: [20.9, 3.45, 2.6], giro: 0.86, recarga: -0.16, escala: 1.4 } as const;
const poner = new Matrix4().compose(
  new Vector3(...LUGAR.en),
  new Quaternion().setFromEuler(new Euler(LUGAR.recarga, LUGAR.giro, 0, "YXZ")),
  new Vector3().setScalar(LUGAR.escala)
);
const enMedidor = (p: Punto) => new Vector3(...p).applyMatrix4(poner);

/** Lugar de cada punta. `bateria` y `alternador` van de 0 a 1: cuánto se han acercado. */
export const puntas = (bateria: number, alternador: number) =>
  ([0, 1] as const).map((i) => {
    const [a, b] = [TOQUES.bateria[i], TOQUES.alternador[i]];
    const en = new Vector3(...a.en).lerp(new Vector3(...b.en), alternador);
    // Baja derecho sobre la pieza, y para cambiar de lugar primero se levanta
    en.y += 3 * (1 - bateria) + 2.6 * Math.sin(Math.PI * alternador) ** 0.8;
    en.x += 1.2 * (1 - bateria);
    const mango = new Vector3(...a.mango).lerp(new Vector3(...b.mango), alternador).normalize();
    return { en, mango };
  });
/** Cable de una punta: sale del enchufe, sube por enfrente del carro y llega al mango. */
export const caminoCable = (i: 0 | 1, { en, mango }: ReturnType<typeof puntas>[number]) => {
  const [x, y, z] = ENCHUFES[i];
  const afuera = i === 0 ? -1 : 1;
  const cola = en.clone().addScaledVector(mango, PUNTA.largo * ESCALA_PUNTA - 0.05);
  const puntos = [
    enMedidor([x, y, z]),
    enMedidor([x, y - 0.05, z + 0.45]),
    enMedidor([x + afuera * 1.1, y + 0.4, z + 0.5]),
    enMedidor([x + afuera * 1.45, y + 2.6, z]),
    new Vector3(19.6, 9.6, (cola.z + LUGAR.en[2] - afuera * 1.4) / 2),
    cola
      .clone()
      .addScaledVector(mango, 0.9)
      .add(new Vector3(0.5, 0, 0)),
    cola,
  ];
  return puntos.map((p) => p.toArray() as Punto);
};
export const ESCALA_PUNTA = 1.15;
