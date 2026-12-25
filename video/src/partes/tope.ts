import { contorno, extruir, suavizar } from "../frenos/formas.ts";
import { caja } from "../carro/piezas.ts";
import { alturaTope, TOPE } from "./guion.ts";

const ANCHO_BASE = 19.4;
export const BASE_CARRO = { ancho: ANCHO_BASE, desde: -15 } as const;

/** Tope de lado a lado de la base, con su centro en el origen. */
export const partesTope = () => {
  const n = 40;
  const perfil = Array.from({ length: n + 1 }, (_, i) => {
    const u = -TOPE.medio + (2 * TOPE.medio * i) / n;
    return [u, alturaTope(u)] as const;
  });
  const medio = ANCHO_BASE / 2 - 0.12;
  return [suavizar(extruir(contorno([...perfil].reverse()), -medio, medio, 0.02))];
};

// ---- Rayas pintadas en las orillas de la base ----

const RAYA = { largo: 2.2, cada: 4.8, lado: 9.05, ancho: 0.26 } as const;
export const geometriaRayaPiso = () =>
  caja([-0.5, 0.5], [-0.05, 0.02], [-RAYA.ancho / 2, RAYA.ancho / 2], 0.02);
/** Centro y largo de cada raya cuando el carro ya rodó `rodado`; en las puntas se recortan. */
export const rayasPiso = (rodado: number, desde: number, hasta: number) => {
  const primera = Math.floor((desde + rodado) / RAYA.cada) * RAYA.cada - rodado;
  const lista: { clave: number; x: number; largo: number }[] = [];
  for (let x = primera; x < hasta; x += RAYA.cada) {
    const [a, b] = [Math.max(x, desde), Math.min(x + RAYA.largo, hasta)];
    if (b - a > 0.1)
      lista.push({ clave: Math.round((x + rodado) / RAYA.cada), x: (a + b) / 2, largo: b - a });
  }
  return lista;
};
export const LADO_RAYAS = RAYA.lado;
