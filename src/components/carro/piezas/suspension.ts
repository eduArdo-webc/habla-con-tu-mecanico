import {
  CatmullRomCurve3,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { anillo, barra, caja, cilX, cilY, cilZ, haciaY, haciaZ, type Tramo } from "./basicas";
import { conEspejo, contorno, extruir, suavizar, tornear } from "./formas";
import { LLANTA, RUEDA } from "./medidas";
import type { LugarEnCarro, ParteDe } from "./partes";
import { lista } from "./pinceles";
import { rampa } from "./superficie";

// Suspensión del carro y el tope que la hace trabajar. Todo se dibuja del lado del pasajero (+Z) y
// se repite del otro. Los lugares ya van medidos desde el piso: traen sumado lo que suben la llanta
// y la carrocería, así que este sistema NO va dentro del grupo que mueve a la carrocería.

const { altura: RY, adelante: XA, atras: XT, lado: RZ } = RUEDA;
const deLosDos = (partes: BufferGeometry[]) => partes.map(conEspejo);

// ---- Movimiento: todo sale del tiempo que lleva la acción ----

/** Lo que dura la acción completa, en segundos. */
export const DURACION_TOPE = 3.1;
export const TOPE = { medio: 2.6, alto: 0.72, lado: 9.2 } as const;
/** El carro rueda justo una vuelta de llanta: al terminar, los rines quedan igual que al inicio. */
const RECORRIDO = 2 * Math.PI * RY;
/** Arranca, va parejo y se detiene. En segundos. */
const RODAR = { arranca: 0.4, frena: 0.8, hasta: 2.9 } as const;
const RAPIDEZ = RECORRIDO / (RODAR.hasta - (RODAR.arranca + RODAR.frena) / 2);
/** Segundo en el que la llanta está justo arriba del tope. */
const ARRIBA = 1.2;

/** Lo que ha rodado el carro hasta el segundo `t`. */
const rodado = (t: number) => {
  const { arranca, frena, hasta } = RODAR;
  if (t >= hasta) return RECORRIDO;
  if (t <= arranca) return (RAPIDEZ * t * t) / (2 * arranca);
  const falta = hasta - t;
  if (falta < frena) return RECORRIDO - (RAPIDEZ * falta * falta) / (2 * frena);
  return RAPIDEZ * (t - arranca / 2);
};

/** Altura del tope a la distancia `u` de su centro. */
export const alturaTope = (u: number) =>
  Math.abs(u) < TOPE.medio ? (TOPE.alto * (1 + Math.cos((Math.PI * u) / TOPE.medio))) / 2 : 0;
/** Cuánto sube una llanta que está a la distancia `u` del tope, sin encimarse. */
const subeLlanta = (u: number) => {
  const R = RY;
  if (Math.abs(u) > R + TOPE.medio) return 0;
  let alto = 0;
  for (let i = -100; i <= 100; i++) {
    const v = (R * i) / 100;
    alto = Math.max(alto, alturaTope(u + v) + Math.sqrt(R * R - v * v) - R);
  }
  return alto;
};

/** Vaivén de la carrocería cuando la llanta ya bajó: cada vez más chico, hasta desaparecer. */
const REBOTE = { desde: 1.42, tamano: 0.27, vaiven: 0.72, calma: 0.36 } as const;
const rebote = (t: number) => {
  const { desde, tamano, vaiven, calma } = REBOTE;
  const pasa = t - desde;
  if (pasa <= 0 || t >= DURACION_TOPE) return 0;
  const orillas = rampa(0, 0.2, pasa) * (1 - rampa(DURACION_TOPE - 0.6, DURACION_TOPE, t));
  return -tamano * Math.exp(-pasa / calma) * Math.sin((2 * Math.PI * pasa) / vaiven) * orillas;
};

/** Cómo va todo en el segundo `t`. */
const postura = (t: number) => {
  const avance = rodado(t);
  const topeX = XA + rodado(ARRIBA) - avance;
  // El tope crece antes de llegar a la llanta y se aplana antes de llegar a las de atrás
  const seVe = rampa(0, 0.3, t) * (1 - rampa(1.8, 2.5, t));
  const sube = subeLlanta(XA - topeX);
  return { sube, gira: -avance / RY, carroceria: 0.13 * sube + rebote(t), topeX, seVe };
};

export type EstadoSuspension = {
  /** Segundos que lleva la acción, de 0 a DURACION_TOPE. */
  tiempo: number;
  /** Ya pasó el tope y todo quedó quieto. */
  termino: boolean;
};
export const ESTADO_SUSPENSION: EstadoSuspension = { tiempo: 0, termino: false };
/** Si se quita la acción a medio camino, termina de pasar el tope así de rápido. */
const PRISA = 3;

export const avanzarSuspension = (
  estado: EstadoSuspension,
  activo: boolean,
  dt: number
): EstadoSuspension => {
  if (quietoSuspension(estado, activo)) return estado;
  if (!activo && estado.termino) return ESTADO_SUSPENSION;
  const tiempo = Math.min(DURACION_TOPE, estado.tiempo + dt * (activo ? 1 : PRISA));
  if (tiempo < DURACION_TOPE) return { tiempo, termino: false };
  return activo ? { tiempo, termino: true } : ESTADO_SUSPENSION;
};
export const quietoSuspension = ({ tiempo, termino }: EstadoSuspension, activo: boolean) =>
  activo ? termino : tiempo === 0;

/** Lo que tiene que mover la escena. Todo se mide desde el lugar en reposo. */
export const movimientoSuspension = ({ tiempo }: EstadoSuspension) => {
  const { sube, gira, carroceria, topeX } = postura(tiempo);
  return {
    /** `sube`: solo las dos de adelante. `gira`: las cuatro, en radianes sobre Z. */
    llanta: { sube, gira },
    /** Lo que suben (o bajan) la carrocería, el motor y todo lo que va atornillado a ella. */
    carroceria: { sube: carroceria },
    topeX,
  };
};

// ---- Adelante ----

/** Eje del amortiguador y del resorte: va derecho, para que el vástago entre sin rozar. */
const POSTE = { z: 5.55, abajo: 3.6, arriba: 7.4, radio: 0.3, hueco: 0.2, boca: 0.15 } as const;
const PLATO = { y: [6.68, 6.8] as Tramo, radio: 0.82 };
const TOPE_ARRIBA = { y: [8.95, 9.2] as Tramo, radio: 0.72 };
/** Lo que el resorte se encaja en sus dos apoyos. */
const ENCAJE = 0.01;
/** Bisagra de la horquilla y distancia hasta su rótula. */
export const HORQUILLA = { y: 2.25, z: 3.65, largo: 2.18 } as const;
const [EN_ROTULA, Z_MANGUETA]: [number, number] = [HORQUILLA.z + HORQUILLA.largo, 5.63];
const BUJES: Tramo[] = [
  [9.1, 9.8],
  [12.2, 12.9],
];

/** Tubo cerrado por abajo, con una boca angosta arriba por donde entra el vástago. */
const tubo = ([abajo, arriba]: Tramo, radio: number, hueco: number, boca: number) =>
  tornear([
    [abajo, 0],
    [abajo, radio, 0.06],
    [arriba, radio, 0.06],
    [arriba, boca],
    [arriba - 0.16, boca],
    [arriba - 0.16, hueco],
    [abajo + 0.16, hueco],
    [abajo + 0.16, 0],
  ]);
/** Vástago con su émbolo en la punta de adentro. */
const vastago = ([abajo, arriba]: Tramo, radio: number, embolo: number) =>
  tornear([
    [abajo, 0],
    [abajo, embolo, 0.02],
    [abajo + 0.24, embolo, 0.02],
    [abajo + 0.24, radio],
    [arriba, radio, 0.03],
    [arriba, 0],
  ]);

const cuerpoAmortiguador = lista(() => [
  [
    "cuerpo",
    deLosDos([
      haciaY(tubo([POSTE.abajo, POSTE.arriba], POSTE.radio, POSTE.hueco, POSTE.boca)).translate(
        XA,
        0,
        POSTE.z
      ),
    ]),
  ],
  [
    "oscuro",
    deLosDos([
      // Con su hoyo: por adentro del tubo pasa el vástago
      haciaY(anillo([POSTE.radio - 0.03, PLATO.radio], PLATO.y, 0.04)).translate(XA, 0, POSTE.z),
    ]),
  ],
]);
const vastagoAmortiguador = lista(() => [
  ["detalle", deLosDos([haciaY(vastago([5.0, 9.42], 0.13, 0.185)).translate(XA, 0, POSTE.z)])],
]);

/** Resorte que cuelga del origen; sus dos puntas van planas para apoyarse parejo. */
const partesResorte = (radio: number, alambre: number, largo: number, espiras: number) => {
  const porVuelta = 18;
  const n = Math.round(espiras * porVuelta);
  const puntos = Array.from({ length: n + 1 }, (_, i) => {
    const vuelta = i / porVuelta;
    const t = vuelta * 2 * Math.PI;
    // Media vuelta plana en cada punta
    const alto = Math.min(1, Math.max(0, (vuelta - 0.4) / (espiras - 0.8)));
    return new Vector3(
      radio * Math.cos(t),
      -largo + alambre + (largo - 2 * alambre) * alto,
      radio * Math.sin(t)
    );
  });
  const lados = 10;
  return [
    new TubeGeometry(new CatmullRomCurve3(puntos), n, alambre, lados),
    ...[puntos[0], puntos[n]].map(({ x, y, z }) =>
      new SphereGeometry(alambre, lados, 6).translate(x, y, z)
    ),
  ];
};
const LARGO_RESORTE = TOPE_ARRIBA.y[0] - PLATO.y[1];
const resorte = lista(() => [
  [
    "tapa",
    deLosDos(
      partesResorte(0.62, 0.105, LARGO_RESORTE + 2 * ENCAJE, 5.5).map((g) =>
        g.translate(XA, 0, POSTE.z)
      )
    ),
  ],
]);

/** Placa en forma de A, con el origen en su bisagra. */
const partesHorquilla = () => {
  const forma = contorno([
    [XA - 0.35, -(EN_ROTULA + 0.17), 0.2],
    [XA + 0.35, -(EN_ROTULA + 0.17), 0.2],
    [12.85, -3.75, 0.2],
    [12.35, -3.55, 0.2],
    [XA, -4.95, 0.3],
    [9.65, -3.55, 0.2],
    [9.15, -3.75, 0.2],
  ]);
  return [suavizar(extruir(forma, 2.12, 2.38, 0.05).rotateX(-Math.PI / 2))];
};
const horquilla = lista(() => {
  const enBisagra = (partes: BufferGeometry[]) =>
    partes.map((g) => g.translate(0, -HORQUILLA.y, -HORQUILLA.z));
  return [
    ["cuerpo", enBisagra(partesHorquilla())],
    [
      "detalle",
      enBisagra([
        ...BUJES.map((x) => cilX(0.26, x, [HORQUILLA.y, HORQUILLA.z], 0.05)),
        // Rótula
        cilY(0.2, [2.3, 2.62], [XA, EN_ROTULA], 0.08),
      ]),
    ],
  ];
});

/** Pieza que carga a la maza; la usan también los frenos. */
export const partesMangueta = () => [
  caja([XA - 0.42, XA + 0.42], [2.5, 4.3], [Z_MANGUETA, Z_MANGUETA + 0.3], 0.12),
];
/** Maza donde se atornilla el rin: `x` es el eje de la rueda, `desde` su punta de adentro. */
const partesMaza = (x: number, desde: number) => {
  const cara = RZ + LLANTA.rin.apoyo - 0.005;
  return [
    haciaZ(
      tornear([
        [desde, 0],
        [desde, 0.33, 0.04],
        [cara - 0.12, 0.33],
        [cara - 0.12, 0.66, 0.02],
        [cara, 0.66, 0.02],
        [cara, 0.33],
        [cara + 0.1, 0.33, 0.03],
        [cara + 0.1, 0],
      ])
    ).translate(x, RY, 0),
  ];
};
const mangueta = lista(() => [["oscuro", deLosDos(partesMangueta())]]);
const mazaAdelante = lista(() => [["detalle", deLosDos(partesMaza(XA, Z_MANGUETA + 0.24))]]);

/** Lo que va atornillado a la carrocería: tope del resorte y soportes de la horquilla. */
const topes = lista(() => [
  ["oscuro", deLosDos([cilY(TOPE_ARRIBA.radio, TOPE_ARRIBA.y, [XA, POSTE.z], 0.05)])],
  [
    "cuerpo",
    deLosDos(
      BUJES.flatMap(([a, b]) => {
        const { y, z } = HORQUILLA;
        const oreja = (x: Tramo) => caja(x, [y - 0.24, y + 0.3], [z - 0.42, z + 0.16], 0.05);
        return [
          oreja([a - 0.12, a - 0.02]),
          oreja([b + 0.02, b + 0.12]),
          caja([a - 0.12, b + 0.12], [y - 0.24, y + 0.3], [z - 0.52, z - 0.34], 0.05),
          cilX(0.09, [a - 0.17, b + 0.17], [y, z], 0.02),
        ];
      })
    ),
  ],
]);

// ---- Atrás ----

/** Bisagra del brazo, asiento del resorte y puntas del amortiguador. */
const ATRAS = {
  bisagra: [XT + 3.7, 3.5],
  resorte: { x: XT + 1.3, z: 4.55, abajo: 3.76, arriba: 6.9 },
  ojoAbajo: [XT - 0.8, 3.3],
  ojoArriba: [XT - 0.38, 8.75],
  z: 4.85,
} as const;
const brazoAtras = lista(() => {
  const [bx, by] = ATRAS.bisagra;
  const { x, z, abajo } = ATRAS.resorte;
  const enBisagra = (partes: BufferGeometry[]) =>
    deLosDos(partes.map((g) => g.translate(-bx, -by, 0)));
  return [
    [
      "cuerpo",
      enBisagra([
        barra([bx, by, 5.0], [XT, RY - 0.1, 5.1], 0.32),
        cilZ(0.42, [4.6, 5.4], [bx, by], 0.06),
        cilZ(0.3, [4.9, 5.9], [XT, RY], 0.05),
        caja([x - 0.4, x + 0.5], [3.2, abajo - 0.1], [4.2, 5.1], 0.1),
        caja([XT - 1, XT + 0.2], [3.05, 3.4], [4.65, 5.1], 0.1),
        cilZ(0.3, [0, 4.9], [XT + 2.5, 3.42], 0.05),
      ]),
    ],
    ["oscuro", enBisagra([cilY(0.8, [abajo - 0.14, abajo], [x, z], 0.04)])],
    ["detalle", enBisagra(partesMaza(XT, 5.85))],
  ];
});
const topesAtras = lista(() => {
  const { x, z, arriba } = ATRAS.resorte;
  return [["oscuro", deLosDos([cilY(0.72, [arriba, arriba + 0.2], [x, z], 0.05)])]];
});
const LARGO_ATRAS = ATRAS.resorte.arriba - ATRAS.resorte.abajo;
const resorteAtras = lista(() => [
  [
    "tapa",
    deLosDos(
      partesResorte(0.58, 0.11, LARGO_ATRAS + 2 * ENCAJE, 6).map((g) =>
        g.translate(0, 0, ATRAS.resorte.z)
      )
    ),
  ],
]);
/** Los dos con el origen en su ojo y a lo largo de Y; la escena los inclina. */
const tuboAtras = lista(() => [
  [
    "cuerpo",
    deLosDos([
      haciaY(tubo([0.1, 3.2], 0.27, 0.17, 0.135)).translate(0, 0, ATRAS.z),
      cilZ(0.2, [ATRAS.z - 0.2, ATRAS.z + 0.2], [0, 0], 0.03),
    ]),
  ],
]);
const vastagoAtras = lista(() => [
  [
    "detalle",
    deLosDos([
      haciaY(vastago([-4.1, -0.05], 0.115, 0.155)).translate(0, 0, ATRAS.z),
      cilZ(0.17, [ATRAS.z - 0.18, ATRAS.z + 0.18], [0, 0], 0.03),
    ]),
  ],
]);

/** Mueve lo de atrás cuando la carrocería sube `c`; las llantas de atrás no se levantan. */
const lugaresAtras = (c: number) => {
  const [bx, by] = ATRAS.bisagra;
  const giro = Math.asin(c / (bx - XT));
  /** A dónde llega un punto del brazo. */
  const enBrazo = (x: number, y: number): readonly [number, number] => {
    const [dx, dy] = [x - bx, y - by];
    return [
      bx + dx * Math.cos(giro) - dy * Math.sin(giro),
      by + c + dx * Math.sin(giro) + dy * Math.cos(giro),
    ];
  };
  const abajo = enBrazo(...ATRAS.ojoAbajo);
  const arriba = [ATRAS.ojoArriba[0], ATRAS.ojoArriba[1] + c] as const;
  const inclina = Math.atan2(abajo[0] - arriba[0], arriba[1] - abajo[1]);
  const { resorte: r } = ATRAS;
  const [asientoX, asiento] = enBrazo(r.x, r.abajo);
  return {
    brazo: { en: [bx, by + c, 0], giro },
    tubo: { en: [...abajo, 0], giro: inclina },
    vastago: { en: [...arriba, 0], giro: inclina },
    resorte: {
      en: [(asientoX + r.x) / 2, r.arriba + c + ENCAJE, 0],
      giro: 0,
      escala: [1, (r.arriba + c - asiento + 2 * ENCAJE) / (LARGO_ATRAS + 2 * ENCAJE), 1],
    },
  } satisfies Record<string, LugarEnCarro>;
};

// ---- Tope del piso ----

const tope = lista(() => {
  const n = 40;
  const perfil = Array.from({ length: n + 1 }, (_, i) => {
    const u = TOPE.medio - (2 * TOPE.medio * i) / n;
    return [u, alturaTope(u)] as const;
  });
  return [["oscuro", [suavizar(extruir(contorno(perfil), -TOPE.lado, TOPE.lado, 0))]]];
});

// ---- Lo que se dibuja ----

type Parte = ParteDe<EstadoSuspension>;
type Postura = ReturnType<typeof postura>;
const parte = (
  nombre: string,
  trozos: Parte["trozos"],
  lugares: (p: Postura) => LugarEnCarro[]
): Parte => ({
  nombre,
  trozos,
  mueve: true,
  lugares: ({ tiempo }) => lugares(postura(tiempo)),
});
const conLlanta = ({ sube }: Postura): LugarEnCarro[] => [{ en: [0, sube, 0], giro: 0 }];
const conCarroceria = ({ carroceria }: Postura): LugarEnCarro[] => [
  { en: [0, carroceria, 0], giro: 0 },
];

export const PIEZAS_SUSPENSION = {
  amortiguador: [
    parte("cuerpo del amortiguador", cuerpoAmortiguador, conLlanta),
    parte("vástago del amortiguador", vastagoAmortiguador, conCarroceria),
  ],
  resorte: [
    parte("resorte", resorte, ({ sube, carroceria }) => [
      {
        en: [0, TOPE_ARRIBA.y[0] + carroceria + ENCAJE, 0],
        giro: 0,
        escala: [
          1,
          (LARGO_RESORTE + carroceria - sube + 2 * ENCAJE) / (LARGO_RESORTE + 2 * ENCAJE),
          1,
        ],
      },
    ]),
  ],
  horquilla: [
    parte("horquilla", horquilla, ({ sube, carroceria }) => {
      const { y, z, largo } = HORQUILLA;
      const giro = -Math.asin((sube - carroceria) / largo);
      return [
        { en: [0, y + carroceria, z], giro, eje: "x" },
        { en: [0, y + carroceria, -z], giro: -giro, eje: "x", escala: [1, 1, -1] },
      ];
    }),
  ],
  resto: [
    parte("mangueta", mangueta, conLlanta),
    parte("maza de adelante", mazaAdelante, conLlanta),
    parte("topes de adelante", topes, conCarroceria),
    parte("brazo de atrás", brazoAtras, ({ carroceria }) => [lugaresAtras(carroceria).brazo]),
    parte("topes de atrás", topesAtras, conCarroceria),
    parte("resorte de atrás", resorteAtras, ({ carroceria }) => [lugaresAtras(carroceria).resorte]),
    parte("tubo de atrás", tuboAtras, ({ carroceria }) => [lugaresAtras(carroceria).tubo]),
    parte("vástago de atrás", vastagoAtras, ({ carroceria }) => [lugaresAtras(carroceria).vastago]),
    parte("tope del piso", tope, ({ topeX, seVe }) => [
      {
        en: [topeX, 0, 0],
        giro: 0,
        // También se angosta: si solo se aplanara, quedaría una mancha en el piso
        escala: [Math.max(0.0001, Math.sqrt(seVe)), Math.max(0.0001, seVe), 1],
      },
    ]),
  ],
} as const satisfies Record<string, readonly Parte[]>;
