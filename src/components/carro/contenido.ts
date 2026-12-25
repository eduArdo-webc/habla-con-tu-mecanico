import type { PiezaMotor } from "./piezas";

// Todo lo propio de cada sistema va aquí: los textos y desde dónde se ve cada pieza.
// Este archivo se carga con la página, así que de ./piezas solo puede traer tipos.

export type PiezaId = Exclude<PiezaMotor, "resto">;
export type Vista = "carro" | "motor";

export interface PiezaDelCarro {
  id: PiezaId;
  nombre: string;
  /** null: el texto todavía no está aprobado. */
  queHace: string | null;
  pregunta: string;
  /**
   * Desde dónde se alcanza a ver, en grados alrededor del carro: 0 es de frente, 90 del lado del
   * pasajero y -90 del lado del conductor. Fuera de ese tramo la cámara se va a `mejor`.
   */
  seVe: { desde: number; hasta: number; mejor: number };
}

const SISTEMA_Y_ESPERA = "¿De qué sistema es esa refacción y qué pasa si todavía no se cambia?";

export const SISTEMA_MOTOR = {
  tituloPiezas: "Piezas del motor",
  nota: "Es una maqueta en cámara lenta. El corte deja ver dos de los cuatro cilindros.",
  piezas: [
    {
      id: "pistones",
      nombre: "Pistones",
      // lección 01 y https://www.motorpasion.com/revision/funcionamiento-motor-combustion-paso-a-paso-video/amp
      queHace:
        "Suben y bajan dentro del motor. Al quemarse, la mezcla de aire y gasolina los empuja hacia abajo: de ahí sale la fuerza.",
      pregunta: SISTEMA_Y_ESPERA,
      seVe: { desde: -80, hasta: 25, mejor: -25 },
    },
    {
      id: "ciguenal",
      nombre: "Cigüeñal",
      // https://www.motor.es/que-es/ciguenal
      queHace:
        "Convierte el sube y baja de los pistones en giro. Esa fuerza pasa por la caja y llega a las llantas.",
      pregunta: SISTEMA_Y_ESPERA,
      seVe: { desde: -80, hasta: 25, mejor: -25 },
    },
    {
      id: "filtroAire",
      nombre: "Filtro de aire",
      // lección 04 y https://www.kia.com/es/todo-sobre-kia/territorio-kia/mantenimiento-y-cuidado-del-vehiculo/importancia-filtros-aire-coche/
      queHace:
        "Retiene polvo y otras partículas antes de que el aire entre al motor. No es el filtro de cabina, que limpia el aire del interior del carro.",
      pregunta: "¿Lo pide el manual a este kilometraje?",
      seVe: { desde: -240, hasta: 40, mejor: -35 },
    },
    {
      id: "bujias",
      nombre: "Bujías",
      queHace: "Producen la chispa que enciende la mezcla de aire y gasolina.", // lección 04
      pregunta: "¿Por qué hay que cambiarlas ya? ¿Me muestra cómo está una?",
      seVe: { desde: -180, hasta: 180, mejor: -25 },
    },
    {
      id: "aceite",
      nombre: "Aceite",
      queHace: "Lubrica las piezas metálicas internas para que no rocen en seco.", // lección 01
      pregunta: "¿Qué tipo de aceite y qué viscosidad lleva?",
      seVe: { desde: -105, hasta: 45, mejor: -25 },
    },
    {
      id: "filtroAceite",
      nombre: "Filtro de aceite",
      queHace:
        "Se cambia junto con el aceite. Si se queda el viejo, su suciedad contamina el aceite limpio.", // lección 04
      pregunta: "¿El cambio de aceite incluye filtro nuevo?",
      seVe: { desde: -110, hasta: 105, mejor: 10 },
    },
  ] satisfies PiezaDelCarro[] as PiezaDelCarro[],
};

export const buscarPieza = (id: PiezaId | null) =>
  SISTEMA_MOTOR.piezas.find((pieza) => pieza.id === id) ?? null;
