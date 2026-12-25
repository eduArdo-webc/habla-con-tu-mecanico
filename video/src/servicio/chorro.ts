import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import type { Punto } from "../carro/piezas.ts";

/** Qué tan rápido cae el aceite: más lento que en la realidad, para alcanzar a verlo. */
const GRAVEDAD = 12;

type Chorro = {
  /** De dónde sale y con qué velocidad. */
  en: Punto;
  hacia: Punto;
  /** Altura de la superficie donde cae. */
  cae: number;
  radio: number;
  /** Segundos que lleva saliendo, y segundos desde que se cortó (si ya se cortó). */
  lleva: number;
  cortado?: number;
};

/** Segundos que tarda en llegar a su superficie. */
export const caida = ({ en, hacia, cae }: Pick<Chorro, "en" | "hacia" | "cae">) =>
  (hacia[1] + Math.sqrt(hacia[1] ** 2 + 2 * GRAVEDAD * (en[1] - cae))) / GRAVEDAD;

export const lugarGota = ({ en, hacia }: Pick<Chorro, "en" | "hacia">, t: number) =>
  new Vector3(
    en[0] + hacia[0] * t,
    en[1] + hacia[1] * t - (GRAVEDAD * t * t) / 2,
    en[2] + hacia[2] * t
  );

const PASOS = 26;
const LADOS = 14;

/** Chorro que cae en curva: se adelgaza al ir más rápido y lleva ondas que bajan con él. */
export const chorro = (datos: Chorro) => {
  const { hacia, radio, lleva, cortado = 0 } = datos;
  const total = caida(datos);
  const [de, a] = [Math.min(cortado, total), Math.min(lleva, total)];
  if (a - de < 0.01) return null;
  const lado = new Vector3(-hacia[2], 0, hacia[0]).normalize();
  const [puntos, normales]: [number[], number[]] = [[], []];
  const aros = Array.from({ length: PASOS + 1 }, (_, i) => {
    const t = de + ((a - de) * i) / PASOS;
    const v = new Vector3(hacia[0], hacia[1] - GRAVEDAD * t, hacia[2]);
    const rapido = v.length();
    const otro = lado.clone().cross(v.normalize());
    const inicio = Math.hypot(...hacia);
    // Las dos puntas se cierran redondas; la de abajo se mete en el aceite
    const llego = a >= total;
    const punta = Math.min(1, cortado > 0 ? i / 3 : 1, llego ? 1 : (PASOS - i) / 3);
    const onda = 1 + 0.09 * Math.sin(34 * (t - lleva * 0.55));
    const r = radio * Math.sqrt((inicio + 1.6) / (rapido + 1.6)) * Math.sqrt(punta) * onda;
    const centro = lugarGota(datos, t);
    return Array.from({ length: LADOS + 1 }, (_, k) => {
      const giro = (k / LADOS) * 2 * Math.PI;
      const n = lado.clone().multiplyScalar(Math.cos(giro)).addScaledVector(otro, Math.sin(giro));
      return { p: centro.clone().addScaledVector(n, r), n };
    });
  });
  for (let i = 0; i < PASOS; i++)
    for (let k = 0; k < LADOS; k++)
      for (const { p, n } of [
        aros[i][k],
        aros[i][k + 1],
        aros[i + 1][k + 1],
        aros[i][k],
        aros[i + 1][k + 1],
        aros[i + 1][k],
      ]) {
        puntos.push(p.x, p.y, p.z);
        normales.push(n.x, n.y, n.z);
      }
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(puntos, 3))
    .setAttribute("normal", new Float32BufferAttribute(normales, 3));
};
