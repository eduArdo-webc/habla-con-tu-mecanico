import type { Punto } from "./basicas";
import type { Trozo } from "./pinceles";

/** Dónde va una pieza, cuánto gira (en radianes, sobre `eje`, que es Z si no se dice) y su escala. */
export type LugarEnCarro = {
  en: Punto;
  giro: number;
  eje?: "x" | "y" | "z";
  /** Hacia dónde apunta su eje X, para lo que sigue un camino. Con esto no cuentan `giro` ni `eje`. */
  hacia?: Punto;
  escala?: Punto;
};

/** Una pieza que se dibuja igual en uno o varios lugares, según el estado de su sistema. */
export type ParteDe<Estado> = {
  nombre: string;
  /** Sus formas, hechas la primera vez que se piden. */
  trozos: () => Trozo[];
  /** Falso si se queda en el mismo lugar para cualquier estado. */
  mueve: boolean;
  /** Siempre la misma cantidad de lugares; lo que se esconde va con escala casi 0. */
  lugares: (estado: Estado) => LugarEnCarro[];
  /** Solo lo que da luz: de 0 (apagado) a 1. */
  brillo?: (estado: Estado) => number;
};
