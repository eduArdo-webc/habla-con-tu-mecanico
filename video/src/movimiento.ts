import { Easing, interpolate } from "remotion";

/** Tiempos de la prueba, en segundos. */
export const TIEMPO = {
  pedal: [1, 2.2],
  interior: [1.12, 1.72], // el pistón empuja la balata de adentro
  exterior: [1.72, 2.15], // enseguida el cuerpo se recorre y trae la de afuera
  frenado: [1.8, 3.9],
} as const;

/** Grados por segundo. A 30 cuadros son 3.4° por cuadro: menos de la mitad de lo que separa a dos aletas (11.25°). */
export const VELOCIDAD = 102;

const suave = Easing.inOut(Easing.sin);
const avance = (segundo: number, [desde, hasta]: readonly [number, number]) =>
  interpolate(segundo, [desde, hasta], [0, 1], {
    easing: suave,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** Grados que ha girado el disco. Es la suma exacta de una velocidad que baja poco a poco hasta cero. */
const giro = (segundo: number) => {
  const [desde, hasta] = TIEMPO.frenado;
  const u = Math.min(Math.max((segundo - desde) / (hasta - desde), 0), 1);
  const frenando = (hasta - desde) * (u - u ** 3 + u ** 4 / 2);
  return VELOCIDAD * (Math.min(segundo, desde) + frenando);
};

export const estado = (segundo: number) => ({
  pedal: avance(segundo, TIEMPO.pedal),
  interior: avance(segundo, TIEMPO.interior),
  exterior: avance(segundo, TIEMPO.exterior),
  giro: (giro(segundo) * Math.PI) / 180,
});
