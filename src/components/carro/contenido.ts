import type { PiezaMotor } from "./piezas";
import type { PIEZAS_CAJA } from "./piezas/caja";
import type { PIEZAS_ELECTRICO } from "./piezas/electrico";
import type { PIEZAS_ENFRIAMIENTO } from "./piezas/enfriamiento";
import type { PIEZAS_FRENOS } from "./piezas/frenos";
import type { PIEZAS_SUSPENSION } from "./piezas/suspension";

// Todo lo propio de cada sistema va aquí: los textos y desde dónde se ve cada pieza.
// Este archivo se carga con la página, así que de ./piezas solo puede traer tipos.

/** Los nombres son los mismos con los que se dibujan. "resto" se dibuja, pero no se elige. */
type PiezasDe = {
  motor: Exclude<PiezaMotor, "resto">;
  enfriamiento: keyof typeof PIEZAS_ENFRIAMIENTO;
  electrico: Exclude<keyof typeof PIEZAS_ELECTRICO, "resto">;
  suspension: Exclude<keyof typeof PIEZAS_SUSPENSION, "resto">;
  frenos: Exclude<keyof typeof PIEZAS_FRENOS, "resto">;
  caja: keyof typeof PIEZAS_CAJA;
};
export type SistemaId = keyof PiezasDe;
export type PiezaId = PiezasDe[SistemaId];
export type Vista = "carro" | SistemaId;

export interface PiezaDelCarro<Id extends PiezaId = PiezaId> {
  id: Id;
  nombre: string;
  queHace: string;
  pregunta: string;
  /**
   * Desde dónde se alcanza a ver, en grados alrededor del carro: 0 es de frente, 90 del lado del
   * pasajero y -90 del lado del conductor. Fuera de ese tramo la cámara se va a `mejor`, y a la
   * altura `elevacion` si la pieza la pide.
   */
  seVe: { desde: number; hasta: number; mejor: number; elevacion?: number };
  /** Las piezas chicas se ven de cerca: a dónde mirar y qué tanto tiene que caber. */
  deCerca?: Acercamiento;
}
/** En unidades del carro: 1 = 100 mm. */
export interface Acercamiento {
  objetivo: readonly [x: number, y: number, z: number];
  /** Lo que tiene que caber, gire como gire: de lado a lado y de abajo a arriba. */
  largo: number;
  alto: number;
}

export interface SistemaDelCarro<Id extends PiezaId = PiezaId> {
  nombre: string;
  tituloPiezas: string;
  /** Lo que dice el botón que lo hace trabajar, detenido y trabajando. */
  accion: { empezar: string; terminar: string };
  nota: string;
  piezas: PiezaDelCarro<Id>[];
}

const SISTEMA_Y_ESPERA = "¿De qué sistema es esa refacción y qué pasa si todavía no se cambia?";
const EN_LA_RUEDA: Acercamiento = { objetivo: [10.4, 3.4, -6.1], largo: 4.4, alto: 3.6 };

export const SISTEMAS: { [S in SistemaId]: SistemaDelCarro<PiezasDe[S]> } = {
  motor: {
    nombre: "Motor",
    tituloPiezas: "Piezas del motor",
    accion: { empezar: "Encender motor", terminar: "Apagar motor" },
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
    ],
  },
  enfriamiento: {
    nombre: "Enfriamiento",
    tituloPiezas: "Piezas del enfriamiento",
    accion: { empezar: "Circular anticongelante", terminar: "Detener" },
    nota: "Es una maqueta en cámara lenta. Las marcas blancas son el anticongelante.",
    piezas: [
      {
        id: "radiador",
        nombre: "Radiador",
        // lección 01
        queHace: "Junto con el anticongelante, evita que el motor se sobrecaliente.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -75, hasta: 75, mejor: 0, elevacion: 20 },
      },
      {
        id: "anticongelante",
        nombre: "Anticongelante",
        // lección 01
        queHace:
          "Circula por el motor y el radiador para controlar la temperatura. También evita óxido interno.",
        pregunta: "¿Qué anticongelante lleva mi carro?",
        seVe: { desde: -80, hasta: 80, mejor: 55, elevacion: 32 },
      },
      {
        id: "ventilador",
        nombre: "Ventilador",
        // aprobado; fuente: https://www.motor.es/que-es/ventilador y https://www.race.es/comprobar-ventilador-coche
        queHace:
          "Hace pasar aire por el radiador. Ayuda sobre todo cuando el carro está detenido o va despacio.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -230, hasta: -100, mejor: -120, elevacion: 25 },
      },
      {
        id: "bomba",
        nombre: "Bomba de agua",
        // aprobado; fuente: https://www.motor.es/que-es/bomba-agua
        queHace: "Hace circular el anticongelante por el motor y el radiador.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: 25, hasta: 135, mejor: 60, elevacion: 20 },
      },
      {
        id: "mangueras",
        nombre: "Mangueras",
        // aprobado; fuente: https://www.kavak.com/mx/blog/refrigeracion-automotriz-como-funciona-este-sistema-de-un-vehiculo
        queHace: "Llevan el anticongelante entre el motor y el radiador.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: 30, hasta: 250, mejor: 80, elevacion: 40 },
      },
    ],
  },
  electrico: {
    nombre: "Eléctrico",
    tituloPiezas: "Piezas del sistema eléctrico",
    accion: { empezar: "Apagar alternador", terminar: "Encender alternador" },
    nota: "Es una maqueta: en un carro real la batería tarda más en vaciarse. Las marcas blancas son la energía.",
    piezas: [
      {
        id: "bateria",
        nombre: "Batería",
        // lección 01, quiz
        queHace: "Sirve sobre todo para arrancar el carro.",
        pregunta: "¿Me mide la batería y también la carga del alternador?",
        seVe: { desde: -180, hasta: 180, mejor: 0 },
      },
      {
        id: "alternador",
        nombre: "Alternador",
        // lección 01
        queHace:
          "Genera electricidad con el motor encendido: recarga la batería y alimenta luces, radio y aire acondicionado.",
        pregunta: "¿Está recargando la batería? ¿Me lo muestra con el multímetro?",
        seVe: { desde: -80, hasta: 240, mejor: 0, elevacion: 30 },
      },
      {
        id: "marcha",
        nombre: "Marcha",
        // aprobado; fuentes: https://www.motor.es/que-es/motor-arranque y, para el nombre, https://www.adn40.mx/es-tendencia/como-diferenciar-una-falla-la-bateria-o-la-marcha-mi-automovil/
        queHace: "Usa la energía de la batería para hacer girar el motor y que encienda.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -65, hasta: 60, mejor: 0, elevacion: 30 },
      },
    ],
  },
  suspension: {
    nombre: "Suspensión",
    tituloPiezas: "Piezas de la suspensión",
    accion: { empezar: "Pasar un tope", terminar: "Pasar un tope" },
    nota: "Es una maqueta en cámara lenta. Mira cómo el resorte se comprime y se estira.",
    piezas: [
      {
        id: "amortiguador",
        nombre: "Amortiguador",
        // lección 01
        queHace: "Controla el rebote del carro al pasar por topes o baches.",
        pregunta: "Si también se cambia la base, ¿sale en la misma mano de obra?",
        seVe: { desde: -180, hasta: 180, mejor: 60 },
      },
      {
        id: "resorte",
        nombre: "Resorte",
        // aprobado; fuente: https://www.motor.mapfre.es/consejos-practicos/consejos-de-mantenimiento/muelles-helicoidales/
        queHace:
          "Sostiene el peso del carro y se comprime con los baches. El amortiguador controla su rebote.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -180, hasta: 180, mejor: 30 },
      },
      {
        id: "horquilla",
        nombre: "Horquilla",
        // lección 01
        queHace:
          "Es un brazo de la suspensión: ayuda a absorber baches y a mantener las llantas pegadas al piso.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -40, hasta: 40, mejor: 15, elevacion: 11 },
      },
    ],
  },
  frenos: {
    nombre: "Frenos",
    tituloPiezas: "Piezas de los frenos",
    accion: { empezar: "Pisar el pedal", terminar: "Soltar el pedal" },
    nota: "Es una maqueta: la separación entre balata y disco está exagerada para que se vea. Aquí va sin la llanta.",
    piezas: [
      {
        id: "pedal",
        nombre: "Pedal",
        // lección 01
        queHace: "Al pisarlo, el líquido de frenos lleva la fuerza de tu pie hasta las ruedas.",
        pregunta: "Si se va hasta el fondo, ¿qué está fallando?",
        seVe: { desde: -180, hasta: 180, mejor: -120 },
      },
      {
        id: "liquido",
        nombre: "Líquido de frenos",
        // lecciones 01 y 03
        queHace:
          "Transmite la fuerza de tu pie desde el pedal hasta las ruedas. Si baja mucho de nivel, hay que revisar si las balatas están muy gastadas o hay una fuga.",
        pregunta: "¿Bajó por balatas gastadas o por una fuga?",
        seVe: { desde: -155, hasta: 125, mejor: -120, elevacion: 20 },
      },
      {
        id: "caliper",
        nombre: "Cáliper",
        // aprobado; fuente: https://www.bremboparts.com/america/en/support/insights/brake-caliper-technology-and-operation-324333
        queHace:
          "Con la presión del líquido de frenos, su pistón aprieta las balatas contra el disco.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -240, hasta: -115, mejor: -150, elevacion: 42 },
        deCerca: EN_LA_RUEDA,
      },
      {
        id: "balatas",
        nombre: "Balatas",
        // lección 03
        queHace: "Aprietan el disco para detener el carro. Se van adelgazando con el uso normal.",
        pregunta: "¿Me muestra cuánta vida les queda?",
        seVe: { desde: -170, hasta: -45, mejor: -150, elevacion: 42 },
        deCerca: EN_LA_RUEDA,
      },
      {
        id: "discos",
        nombre: "Discos",
        // lección 03
        queHace: "Giran con la llanta y reciben la presión de las balatas para frenar.",
        pregunta: "¿Qué grosor tienen y cuál es su mínimo?",
        seVe: { desde: -150, hasta: -20, mejor: -110, elevacion: 30 },
        deCerca: EN_LA_RUEDA,
      },
    ],
  },
  caja: {
    nombre: "Caja",
    tituloPiezas: "Piezas de la caja",
    accion: { empezar: "Meter segunda", terminar: "Volver a primera" },
    nota: "Es una maqueta de una caja estándar en cámara lenta. Solo muestra dos velocidades.",
    piezas: [
      {
        id: "cuerpoCaja",
        nombre: "Caja",
        // lección 01
        queHace: "Lleva la fuerza del motor hasta las llantas y cambia de velocidad.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -140, hasta: 20, mejor: -48, elevacion: 28 },
      },
      {
        id: "clutch",
        nombre: "Clutch",
        // aprobado; fuente: https://www.motor.es/que-es/transmision
        queHace:
          "Conecta y desconecta el giro del motor con la caja. En una automática, ese trabajo lo hace un convertidor de par.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -140, hasta: 20, mejor: -48, elevacion: 28 },
      },
      {
        id: "engranes",
        nombre: "Engranes",
        // aprobado; fuente: https://www.motor.es/noticias/como-funciona-caja-de-cambios-202065744.html
        queHace:
          "Son de distintos tamaños. En primera dan más fuerza y menos velocidad; al subir de velocidad, es al revés.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -140, hasta: 20, mejor: -48, elevacion: 28 },
      },
      {
        id: "diferencial",
        nombre: "Diferencial",
        // aprobado; fuentes: https://www.motor.es/que-es/diferencial y https://www.motor.mapfre.es/consejos-practicos/consejos-de-mantenimiento/diferencial-coche/
        queHace:
          "Reparte el giro entre las dos llantas y deja que la de afuera gire más rápido en las curvas.",
        pregunta: SISTEMA_Y_ESPERA,
        // Desde atrás: por delante lo tapan los engranes
        seVe: { desde: -175, hasta: -115, mejor: -140, elevacion: 34 },
        deCerca: { objetivo: [11.2, 3.7, -3.2], largo: 5.5, alto: 4 },
      },
      {
        id: "flechas",
        nombre: "Flechas",
        // aprobado; fuente: https://www.motor.es/que-es/palier
        queHace: "Llevan el giro del diferencial a las llantas.",
        pregunta: SISTEMA_Y_ESPERA,
        seVe: { desde: -140, hasta: 20, mejor: -48, elevacion: 28 },
        deCerca: { objetivo: [11.6, 4.2, 0], largo: 14.5, alto: 4.5 },
      },
    ],
  },
};

const TODOS: SistemaDelCarro[] = Object.values(SISTEMAS);
const PIEZAS = TODOS.flatMap(({ piezas }) => piezas);
export const buscarPieza = (id: PiezaId | null) => PIEZAS.find((pieza) => pieza.id === id) ?? null;
