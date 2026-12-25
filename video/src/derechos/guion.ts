import { avance } from "../guion.ts";
import { entre, pasos, SALE, type Letrero } from "../objetos/tiempo.ts";

/** Guion del video de derechos: qué pasa en cada segundo. Todo se calcula a partir del tiempo. */
export const DURACION = 53;

export const LETREROS: Letrero[] = [
  { renglones: ["Antes de dejarlo,", "toma 4 fotos"], tramo: [-1, 4.95] },
  { renglones: ["Pide tu orden", "de servicio"], tramo: [5, 11.95] },
  { renglones: ["¿Hallaron", "otra falla?"], tramo: [12, 16.95] },
  { renglones: ["Primero te avisan", "y tú autorizas"], tramo: [17, 23.95] },
  { renglones: ["Desde el inicio, pide", "tus piezas viejas"], tramo: [24, 28.95] },
  { renglones: ["Así ves", "qué cambiaron"], tramo: [29, 34.95] },
  { renglones: ["Pide la garantía", "por escrito"], tramo: [35, 40.95] },
  { renglones: ["Guarda", "todos tus papeles"], tramo: [41, 46.95] },
  { renglones: ["¿No cumplen?", "Acude a PROFECO"], tramo: [47, 99] },
];

/** Cuándo empieza a entrar cada escena. La de las piezas viejas dura dos títulos. */
export const ESCENAS = {
  fotos: 0,
  orden: 4.65,
  taller: 11.65,
  aviso: 16.65,
  piezas: 23.65,
  garantia: 34.65,
  papeles: 40.65,
  mostrador: 46.65,
} as const;

/** Segundos donde el video guarda un cuadro completo: al cambiar de escena. */
export const COMPLETOS = Object.values(ESCENAS)
  .slice(1)
  .map((desde) => desde + SALE);

/** Qué tanto ha entrado algo que aparece en `desde`. */
export const entra = (s: number, desde: number, dura = 0.5) => avance(s, [desde, desde + dura]);

// ---- Fotos ----

/** A qué hora queda cada foto en la pantalla: tablero, un costado, el frente y el otro costado. */
export const FOTOS = [0.7, 1.6, 2.6, 3.6] as const;

/** Giro del carro, en grados: enseña un costado, el frente y el otro costado. */
export const giroCarro = (s: number) => pasos(s, 34, [[0.6, 4.6, -122]]);

// ---- Orden de servicio ----

export const RENGLONES = [5.7, 6.9, 8.1, 9.3] as const;

// ---- Carro en el elevador ----

/** Altura del elevador, en metros. */
export const subida = (s: number) => entre(0, 1.28, avance(s, [12.3, 14.4]));

// ---- Aviso y autorización ----

export const AVISO = 17.6; // llega el mensaje del taller
export const AUTORIZO = 19.8; // tú contestas
/** Giro de la llave, en grados: no se mueve hasta que autorizas. */
export const giroHerramienta = (s: number) =>
  pasos(s, 78, [
    [20.7, 21.9, 22],
    [22.2, 23.4, -14],
  ]);

// ---- Piezas viejas ----

/** Bajada de la balata vieja a su caja: 0 arriba, 1 adentro. */
export const guardada = (s: number) => avance(s, [24.8, 25.9]);
/** Tapas: 1 cerradas. Se cierran con la pieza adentro y se vuelven a abrir para enseñarla. */
export const tapas = (s: number) => avance(s, [25.8, 26.8]) * (1 - avance(s, [28.8, 29.9]));
/** La caja se hace a un lado y la pieza se asoma. */
export const aUnLado = (s: number) => avance(s, [28.8, 30.4]);
export const asomada = (s: number) => avance(s, [29.9, 32.1]);
export const cajaNueva = (s: number) => avance(s, [30.6, 31.5]);

// ---- Garantía ----

/** El sello de goma va de su lugar a la nota (1) y regresa (0). */
export const vaYViene = (s: number) => avance(s, [35.9, 36.8]) * (1 - avance(s, [38.2, 39.1]));
/** Altura del sello de goma: se levanta, baja sobre el papel, y otra vez a su lugar. */
export const alturaSello = (s: number, papel: number) =>
  pasos(s, 0, [
    [35.5, 36.3, 1],
    [36.6, 37.3, papel],
    [37.6, 38.4, 1],
    [38.8, 39.6, 0],
  ]);
/** El papel queda pintado cuando la goma lo toca. */
export const pintado = (s: number) => (s >= 37.4 ? 1 : 0);

// ---- Papeles y mostrador ----

/** A qué hora entra cada papel a la carpeta; su nombre se ve cuando ya está en su lugar. */
export const PAPELES = [41.3, 42.4, 43.5, 44.6] as const;
export const papelDentro = (s: number, i: number) => avance(s, [PAPELES[i], PAPELES[i] + 0.9]);
export const conNombre = (s: number, i: number) => avance(s, [PAPELES[i] + 0.9, PAPELES[i] + 1.15]);
/** La carpeta llega al mostrador. */
export const llegada = (s: number) => avance(s, [47.6, 49.3]);
