import type { ComponentType } from "react";
import {
  DibujoDesgaste,
  DibujoDiscoLiso,
  DibujoEje,
} from "@/components/course/frenos/DibujosFrenos";
import {
  DibujoDesglose,
  DibujoManual,
  DibujoMedir,
  DibujoPedal,
  DibujoPermiso,
  DibujoTemperatura,
} from "@/components/course/visual/DibujosAvisos";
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

type Dibujo = ComponentType<{ className?: string }>;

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
  aviso: { tipo: "peligro" | "clave"; titulo: string; texto: string; Dibujo: Dibujo };
  /** `senal`: el punto del dibujo, en porcentajes, de donde sale la línea hacia el texto. */
  puntos: { Dibujo: Dibujo; texto: string; senal: { x: number; y: number } }[];
  preguntas: string[];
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
    titulo: "Pide grúa",
    texto: "Si el pedal se va al fondo o casi no frena.",
    Dibujo: DibujoPedal,
  },
  puntos: [
    {
      Dibujo: DibujoDesgaste,
      texto: "Las balatas se gastan. Es normal.",
      senal: { x: 75, y: 50 },
    },
    {
      Dibujo: DibujoDiscoLiso,
      texto: "Disco liso y sin vibrar: no se rectifica.",
      senal: { x: 75, y: 50 },
    },
    {
      Dibujo: DibujoEje,
      texto: "Se cambian las dos del mismo eje.",
      senal: { x: 75, y: 61 },
    },
  ],
  preguntas: [
    "¿Cuánta vida les queda a las balatas?",
    "¿Por qué hay que rectificar?",
    "¿Qué grosor tienen los discos y cuál es el mínimo?",
  ],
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
    texto: "Pide que midan la batería y el alternador.",
    Dibujo: DibujoMedir,
  },
  puntos: [
    {
      Dibujo: DibujoFuerza,
      texto: "El motor y la caja mueven las llantas.",
      senal: { x: 38, y: 46 },
    },
    {
      Dibujo: DibujoRecarga,
      texto: "La batería arranca; el alternador la recarga.",
      senal: { x: 90, y: 66 },
    },
    {
      Dibujo: DibujoAnticongelante,
      texto: "Anticongelante sí; agua de la llave, nunca.",
      senal: { x: 92, y: 38 },
    },
  ],
  preguntas: [
    "¿De qué sistema es esa pieza?",
    "¿Qué pasa si todavía no se cambia?",
    "¿Midió la batería y el alternador?",
  ],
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
    Dibujo: DibujoTemperatura,
  },
  puntos: [
    {
      Dibujo: DibujoAviso,
      texto: "Verde o azul: solo te avisa.",
      senal: { x: 86, y: 50 },
    },
    {
      Dibujo: DibujoRevisar,
      texto: "Amarillo fijo: revísalo pronto en el taller.",
      senal: { x: 88, y: 42 },
    },
    {
      Dibujo: DibujoEscaner,
      texto: "Check Engine: primero pide el código.",
      senal: { x: 88, y: 34 },
    },
  ],
  preguntas: [
    "¿Qué código dio el escáner?",
    "¿Qué falla indica?",
    "¿Por qué hay que cambiar esta pieza?",
  ],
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
    texto: "Lo que toca por kilometraje. Lo opcional, aparte.",
    Dibujo: DibujoManual,
  },
  puntos: [
    {
      Dibujo: DibujoMenor,
      texto: "Menor: aceite y filtro de aceite.",
      senal: { x: 80, y: 55 },
    },
    {
      Dibujo: DibujoMayor,
      texto: "Mayor: también filtros de aire y cabina, y bujías si tocan.",
      senal: { x: 82, y: 50 },
    },
    {
      Dibujo: DibujoAditivos,
      texto: "Con buen aceite no hacen falta aditivos.",
      senal: { x: 88, y: 52 },
    },
  ],
  preguntas: [
    "¿Qué incluye exactamente?",
    "¿Qué aceite lleva y de qué viscosidad?",
    "¿Lo pide el manual a este kilometraje?",
  ],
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
    texto: "Pídelo por escrito, en papel o por WhatsApp.",
    Dibujo: DibujoDesglose,
  },
  puntos: [
    {
      Dibujo: DibujoPiezas,
      texto: "Cada pieza, con su cantidad y calidad.",
      senal: { x: 90, y: 69 },
    },
    {
      Dibujo: DibujoManoDeObra,
      texto: "La mano de obra va aparte.",
      senal: { x: 84, y: 36 },
    },
    {
      Dibujo: DibujoJuntas,
      texto: "Si dos piezas salen juntas, no pagues doble mano de obra.",
      senal: { x: 95, y: 58 },
    },
  ],
  preguntas: [
    "¿Qué piezas son y de qué calidad?",
    "¿El total ya incluye IVA?",
    "¿Qué es ‘Varios’?",
  ],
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
    texto: "Primero te avisan el costo y esperan tu permiso.",
    Dibujo: DibujoPermiso,
  },
  puntos: [
    {
      Dibujo: DibujoOrden,
      texto: "Al dejar el carro, pide tu orden de servicio.",
      senal: { x: 88, y: 34 },
    },
    {
      Dibujo: DibujoPiezasViejas,
      texto: "Al autorizar, pide tus piezas viejas.",
      senal: { x: 84, y: 32 },
    },
    {
      Dibujo: DibujoPapeles,
      texto: "Guarda orden, cotización, mensajes y nota.",
      senal: { x: 92, y: 30 },
    },
  ],
  preguntas: [
    "¿Me da mi orden de servicio?",
    "¿Me guarda las piezas viejas y las cajas de las nuevas?",
    "¿Me da la garantía por escrito?",
  ],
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
