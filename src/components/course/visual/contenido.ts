import type { ComponentType } from "react";
import {
  DibujoDesgaste,
  DibujoDiscoLiso,
  DibujoEje,
} from "@/components/course/frenos/DibujosFrenos";
import {
  DibujoFuerza,
  DibujoRecarga,
  DibujoAnticongelante,
  DibujoAviso,
  DibujoRevisar,
  DibujoEscaner,
  DibujoMenor,
  DibujoMayor,
  DibujoAditivos,
  DibujoPiezas,
  DibujoManoDeObra,
  DibujoJuntas,
  DibujoOrden,
  DibujoPiezasViejas,
  DibujoPapeles,
} from "@/components/course/visual/DibujosLecciones";

export interface ContenidoVisual {
  video: {
    /** Carpeta en public/lecciones; el video lleva el mismo nombre. */
    carpeta: string;
    segundos: number;
    /** Para lectores de pantalla. Se lee "Video: …" */
    nombre: string;
    texto: string[];
    nota?: string;
  };
  /** `peligro` va en rojo y es solo para riesgos; `clave`, para el consejo más importante. */
  aviso: { tipo: "peligro" | "clave"; titulo: string; texto: string };
  puntos: { Dibujo: ComponentType<{ className?: string }>; texto: string; clave: string }[];
  preguntas: string[];
  /** Nombre de la persona del ejemplo real, para el botón "Leer más". */
  ejemploDe: string;
}

const frenos: ContenidoVisual = {
  video: {
    carpeta: "frenos",
    segundos: 52,
    nombre: "cómo frenan las balatas y el disco",
    texto: [
      "La rueda gira y se detiene. Al quitar la llanta y abrir la pieza azul se ven el disco y las balatas.",
      "Baja el pedal. Las balatas aprietan el disco por los dos lados hasta que deja de girar.",
      "Con el uso, la balata se adelgaza: se comparan una nueva y una gastada.",
      "Rectificar empareja el disco, pero le quita metal y queda más delgado.",
      "Disco liso y sin vibración: no hace falta rectificar. Con surcos y buen grosor: sí conviene. Muy delgado: toca disco nuevo.",
      "Al final, el consejo: pide que te muestren balatas y discos.",
    ],
    nota: "Es una maqueta: los movimientos y el desgaste están exagerados para que se noten.",
  },
  aviso: {
    tipo: "peligro",
    titulo: "No lo manejes: pide grúa",
    texto: "Si el pedal se va hasta el fondo o el carro casi no frena.",
  },
  puntos: [
    {
      Dibujo: DibujoDesgaste,
      texto: "Las balatas se gastan con el uso.",
      clave: "Eso es normal.",
    },
    {
      Dibujo: DibujoDiscoLiso,
      texto: "Un disco liso y sin vibración",
      clave: "no necesita rectificado.",
    },
    {
      Dibujo: DibujoEje,
      texto: "Las balatas se cambian",
      clave: "en las dos ruedas del mismo eje.",
    },
  ],
  preguntas: [
    "¿Me muestra cuánta vida les queda a las balatas?",
    "¿Por qué hay que rectificar los discos?",
    "¿Qué grosor tienen los discos y cuál es el mínimo del fabricante?",
  ],
  ejemploDe: "Sofía",
};

const partes: ContenidoVisual = {
  video: {
    carpeta: "partes",
    segundos: 54,
    nombre: "los 6 sistemas del carro",
    texto: [
      "El carro se vuelve transparente y se ven sus 6 sistemas.",
      "El motor da la fuerza y la caja la lleva a las llantas.",
      "El enfriamiento evita que el motor se caliente y el sistema eléctrico da la energía.",
      "La suspensión absorbe los baches y los frenos detienen el carro.",
      "La batería arranca el carro y el alternador la recarga.",
      "Si el carro se apaga, quizá no es la batería: pide que midan los dos.",
    ],
  },
  aviso: {
    tipo: "clave",
    titulo: "Antes de comprar una batería",
    texto: "Pide que midan la batería y la carga del alternador.",
  },
  puntos: [
    {
      Dibujo: DibujoFuerza,
      texto: "El motor da la fuerza y la caja",
      clave: "la lleva a las llantas.",
    },
    {
      Dibujo: DibujoRecarga,
      texto: "La batería arranca el carro;",
      clave: "el alternador la recarga.",
    },
    {
      Dibujo: DibujoAnticongelante,
      texto: "El anticongelante evita que el motor se caliente.",
      clave: "Nunca uses agua de la llave.",
    },
  ],
  preguntas: [
    "¿De qué sistema es esa refacción?",
    "¿Qué pasa si todavía no se cambia?",
    "¿Midió la batería y el alternador?",
  ],
  ejemploDe: "Mariana",
};

const testigos: ContenidoVisual = {
  video: {
    carpeta: "testigos",
    segundos: 52,
    nombre: "qué significan los testigos del tablero",
    texto: [
      "Al encender el carro, todos los testigos prenden y luego se apagan.",
      "Si uno se queda, mira su color. Verde o azul: solo te avisa. Amarillo: revísalo pronto. Rojo: oríllate y apágalo.",
      "Temperatura: no abras el tapón. Presión de aceite: apaga el motor.",
      "Frenos: puede ser el freno de mano o que falta líquido.",
      "Check Engine: pide el código. Si parpadea, trátalo como rojo.",
      "Al final, el consejo: primero el escáner, luego las piezas.",
    ],
  },
  aviso: {
    tipo: "peligro",
    titulo: "Rojo o parpadeando: detente",
    texto: "Oríllate en un lugar seguro y apaga el motor. Nunca abras el tapón caliente.",
  },
  puntos: [
    { Dibujo: DibujoAviso, texto: "Verde o azul:", clave: "solo te avisa." },
    { Dibujo: DibujoRevisar, texto: "Amarillo fijo:", clave: "revísalo pronto en el taller." },
    {
      Dibujo: DibujoEscaner,
      texto: "Check Engine:",
      clave: "pide el código antes de cambiar piezas.",
    },
  ],
  preguntas: [
    "¿Qué código exacto dio el escáner?",
    "¿Qué falla indica ese código?",
    "¿Por qué hay que cambiar esta pieza?",
  ],
  ejemploDe: "Luis",
};

const servicio: ContenidoVisual = {
  video: {
    carpeta: "servicio",
    segundos: 50,
    nombre: "qué incluye el servicio menor y el mayor",
    texto: [
      "Un servicio cambia lo que se gasta.",
      "Sale el aceite viejo, se pone un filtro de aceite nuevo y entra aceite nuevo: eso es un servicio menor.",
      "El mayor suma el filtro de aire y el filtro de cabina, y bujías si lo dice tu manual.",
      "Los aditivos se hacen a un lado: el buen aceite ya los trae.",
      "Al final, el consejo: pide solo lo que marca tu manual.",
    ],
  },
  aviso: {
    tipo: "clave",
    titulo: "Pide solo lo que marca tu manual",
    texto: "Que coticen lo que toca por kilometraje y separen lo opcional.",
  },
  puntos: [
    { Dibujo: DibujoMenor, texto: "Servicio menor:", clave: "aceite y filtro de aceite." },
    {
      Dibujo: DibujoMayor,
      texto: "Servicio mayor:",
      clave: "suma filtros de aire y de cabina, y bujías si tocan.",
    },
    { Dibujo: DibujoAditivos, texto: "Con un buen aceite,", clave: "no hacen falta aditivos." },
  ],
  preguntas: [
    "¿Qué incluye exactamente?",
    "¿Qué tipo de aceite y qué viscosidad lleva?",
    "¿Lo pide el manual a este kilometraje?",
  ],
  ejemploDe: "Jorge",
};

const cotizacion: ContenidoVisual = {
  video: {
    carpeta: "cotizacion",
    segundos: 52,
    nombre: "qué debe traer una buena cotización",
    texto: [
      "Con un solo precio no puedes comparar.",
      "Una buena cotización separa cinco cosas: tu carro y la fecha, cada pieza y su calidad, la mano de obra, el IVA, y la entrega con garantía.",
      "El amortiguador y su base salen juntos: pregunta si es una sola mano de obra.",
      "Si dice “Varios”, pregunta qué es.",
      "Al final, el consejo: pide todo por escrito.",
    ],
  },
  aviso: {
    tipo: "clave",
    titulo: "No autorices sin desglose",
    texto: "Pide la cotización por escrito, en papel o por WhatsApp.",
  },
  puntos: [
    { Dibujo: DibujoPiezas, texto: "Cada pieza va", clave: "con su cantidad y su calidad." },
    { Dibujo: DibujoManoDeObra, texto: "La mano de obra va", clave: "aparte de las piezas." },
    {
      Dibujo: DibujoJuntas,
      texto: "Si dos piezas salen juntas,",
      clave: "no pagues doble mano de obra.",
    },
  ],
  preguntas: [
    "¿Qué piezas son y de qué calidad?",
    "¿El total ya incluye IVA?",
    "¿Qué material es ‘Varios’?",
  ],
  ejemploDe: "Daniel",
};

const derechos: ContenidoVisual = {
  video: {
    carpeta: "derechos",
    segundos: 53,
    nombre: "qué pedir en el taller antes, durante y después",
    texto: [
      "Antes de dejar el carro, toma 4 fotos y pide tu orden de servicio.",
      "Si hallan otra falla, primero te avisan y tú autorizas.",
      "Desde el inicio, pide tus piezas viejas: así ves qué cambiaron.",
      "Pide la garantía por escrito y guarda todos tus papeles.",
      "Si no cumplen, acude a PROFECO.",
    ],
  },
  aviso: {
    tipo: "clave",
    titulo: "No te pueden cobrar lo que no autorizaste",
    texto: "Si hallan otra falla, primero te avisan el costo y esperan tu permiso.",
  },
  puntos: [
    { Dibujo: DibujoOrden, texto: "Al dejar el carro,", clave: "pide tu orden de servicio." },
    { Dibujo: DibujoPiezasViejas, texto: "Desde que autorizas,", clave: "pide tus piezas viejas." },
    {
      Dibujo: DibujoPapeles,
      texto: "Orden, cotización, mensajes y nota:",
      clave: "guárdalos, son tu respaldo.",
    },
  ],
  preguntas: [
    "¿Me da mi orden de servicio?",
    "¿Me guarda las piezas viejas y las cajas de las nuevas?",
    "¿Qué garantía tiene? ¿Me la da por escrito?",
  ],
  ejemploDe: "Claudia",
};

/** Por slug. La lección que no esté aquí se muestra con la página clásica. */
export const CONTENIDO_VISUAL: Partial<Record<string, ContenidoVisual>> = {
  "frenos-balatas-discos-rectificado": frenos,
  "partes-basicas-del-carro": partes,
  "testigos-del-tablero": testigos,
  "servicio-y-afinacion": servicio,
  "como-leer-una-cotizacion": cotizacion,
  "tus-derechos-como-cliente": derechos,
};
