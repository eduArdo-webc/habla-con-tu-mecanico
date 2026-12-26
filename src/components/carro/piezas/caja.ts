import { Vector2, type BufferGeometry } from "three";
import { anillo, barra, caja, cilY, cilZ, haciaY, haciaZ, type Punto, type Tramo } from "./basicas";
import { vueltas } from "./detalle";
import { hacia, PASO_MOTOR } from "./enfriamiento";
import { extruir, suavizar, tornear, type Esquina } from "./formas";
import { LLANTA, LUGAR_MOTOR, RUEDA } from "./medidas";
import type { LugarEnCarro, ParteDe } from "./partes";
import { lista } from "./pinceles";
import { rampa } from "./superficie";

// Caja estándar abierta, con dos de sus velocidades. Todo va en los ejes del motor: el origen es el
// centro del cigüeñal y -Z es el lado del conductor. Tres flechas paralelas: la de entrada (sigue al
// motor cuando el clutch está cerrado), la secundaria y la del diferencial, que mueve las llantas.

const VUELTA = 2 * Math.PI;

// ---- Medidas ----

/** El tamaño del diente es el mismo en los dos engranes de cada par: por eso embonan. */
const MODULO = 1 / 12;
const MODULO_FINAL = 0.08;
export const DIENTES = {
  primera: { entrada: 9, salida: 27 },
  segunda: { entrada: 14, salida: 22 },
  final: { entrada: 18, salida: 28 },
} as const;
const { primera, segunda, final } = DIENTES;
/** Vueltas de la flecha de entrada por cada una de la secundaria. */
const RELACION = {
  primera: primera.salida / primera.entrada,
  segunda: segunda.salida / segunda.entrada,
} as const;

type Eje = readonly [x: number, y: number];
const ENTRADA: Eje = [0, 0];
/** Justo en el eje de las llantas de adelante. */
const DIFERENCIAL: Eje = [RUEDA.adelante - LUGAR_MOTOR[0], RUEDA.altura - LUGAR_MOTOR[1]];
/** Arriba de las otras dos, a la distancia que piden los dientes. */
const SECUNDARIA: Eje = (() => {
  const a = ((primera.entrada + primera.salida) * MODULO) / 2;
  const b = ((final.entrada + final.salida) * MODULO_FINAL) / 2;
  const [x, y] = DIFERENCIAL;
  const d = Math.hypot(x, y);
  const largo = (a * a - b * b + d * d) / (2 * d);
  const alto = Math.sqrt(a * a - largo * largo);
  return [(x * largo + y * alto) / d, (y * largo - x * alto) / d];
})();
export const EJES_CAJA = { ENTRADA, SECUNDARIA, DIFERENCIAL } as const;

const Z = {
  volante: [-2.78, -2.62],
  tapaClutch: [-3.34, -3.24],
  final: [-3.86, -3.6],
  primera: [-4.24, -4.0],
  segunda: [-5.1, -4.86],
} as const satisfies Record<string, Tramo>;
/** Centro del collarín con cada velocidad puesta. */
const COLLARIN = { primera: -4.38, segunda: -4.72 } as const;
/** Lo que se separan el disco y el plato al abrir el clutch. Exagerado: de verdad es muy poco. */
const ABRE = 0.07;
const RADIO_FLECHA = 0.17;

// ---- Engranes ----

/** Engrane recto alrededor de Z, con un diente hacia +X. */
const engrane = (dientes: number, modulo: number, [desde, hasta]: Tramo, hoyos = 0) => {
  const radio = (dientes * modulo) / 2;
  const [punta, fondo] = [radio + 0.85 * modulo, radio - 1.1 * modulo];
  const paso = VUELTA / dientes;
  const en = (r: number, t: number) => new Vector2(r * Math.cos(t), r * Math.sin(t));
  const orilla = Array.from({ length: dientes }, (_, i) =>
    (
      [
        [fondo, -0.31],
        [radio, -0.235],
        [punta, -0.13],
        [punta, 0.13],
        [radio, 0.235],
        [fondo, 0.31],
      ] as const
    ).map(([r, t]) => en(r, (i + t) * paso))
  ).flat();
  const medio = (fondo + 0.3) / 2;
  const claro = Math.min((fondo - 0.3) / 2 - 0.07, (medio * Math.PI) / Math.max(1, hoyos) - 0.06);
  const lados = vueltas(Math.max(0.1, claro));
  const huecos = Array.from({ length: hoyos }, (_, i) =>
    Array.from({ length: lados }, (_, k) =>
      en(claro, (k * VUELTA) / lados).add(en(medio, (i * VUELTA) / hoyos))
    )
  );
  return suavizar(extruir(orilla, desde, hasta, 0.012, huecos));
};

const flechaEntrada = lista(() => [
  ["tapa", [cilZ(RADIO_FLECHA, [-5.38, -2.84], [0, 0], 0.03)]],
  [
    "detalle",
    [engrane(primera.entrada, MODULO, Z.primera), engrane(segunda.entrada, MODULO, Z.segunda)],
  ],
]);
const flechaSecundaria = lista(() => [
  ["tapa", [cilZ(RADIO_FLECHA, [-5.38, -3.4], [0, 0], 0.03)]],
  ["detalle", [engrane(final.entrada, MODULO_FINAL, Z.final)]],
]);
/** Estos dos giran sueltos sobre la secundaria hasta que el collarín amarra a uno. */
const engranePrimera = lista(() => [["detalle", [engrane(primera.salida, MODULO, Z.primera, 5)]]]);
const engraneSegunda = lista(() => [["detalle", [engrane(segunda.salida, MODULO, Z.segunda, 5)]]]);

/** Collarín con su canal, con el origen en su centro. */
const collarin = lista(() => [
  [
    "tapa",
    [
      haciaZ(
        tornear([
          [-0.12, RADIO_FLECHA - 0.02],
          [-0.12, 0.46, 0.02],
          [-0.07, 0.46, 0.02],
          [-0.07, 0.38],
          [0.07, 0.38],
          [0.07, 0.46, 0.02],
          [0.12, 0.46, 0.02],
          [0.12, RADIO_FLECHA - 0.02],
        ])
      ),
      ...Array.from({ length: 6 }, (_, i) =>
        [-0.095, 0.095].map((z) =>
          caja([0.44, 0.52], [-0.06, 0.06], [z - 0.024, z + 0.024], 0.01).rotateZ((i * VUELTA) / 6)
        )
      ).flat(),
    ],
  ],
]);
/** Horquilla que empuja al collarín: entra en su canal y cuelga de una varilla. */
const HACIA_ARRIBA = (115 * Math.PI) / 180;
const horquilla = lista(() => {
  const n = 14;
  const arco = (r: number, k: number): Esquina => {
    const t = -1.35 + (2.7 * k) / n;
    return [r * Math.cos(t), r * Math.sin(t)];
  };
  const puntos = [
    ...Array.from({ length: n + 1 }, (_, k) => arco(0.62, k)),
    ...Array.from({ length: n + 1 }, (_, k) => arco(0.4, n - k)),
  ].map(([x, y]) => new Vector2(x, y));
  return [
    [
      "oscuro",
      [
        suavizar(extruir(puntos, -0.05, 0.05, 0.01)),
        caja([0.58, 1.42], [-0.1, 0.1], [-0.05, 0.05], 0.03),
        cilZ(0.09, [-0.85, 0.85], [1.45, 0], 0.03),
      ].map((g) => g.rotateZ(HACIA_ARRIBA)),
    ],
  ];
});

// ---- Clutch ----

/** Volante y tapa: van atornillados al motor y giran siempre con él. */
const volante = lista(() => [
  [
    "cuerpo",
    [
      engrane(64, 0.0445, Z.volante),
      ...Array.from({ length: 6 }, (_, i) =>
        caja(
          [1.29, 1.4],
          [-0.14, 0.14],
          [Z.tapaClutch[0] + 0.02, Z.volante[0] + 0.02],
          0.03
        ).rotateZ((i * VUELTA) / 6)
      ),
    ],
  ],
  [
    "oscuro",
    [
      haciaZ(anillo([1.0, 1.42], Z.tapaClutch, 0.03)),
      // Los dedos del resorte que aprieta al plato
      ...Array.from({ length: 12 }, (_, i) =>
        caja([0.36, 1.04], [-0.08, 0.08], [-3.31, -3.26], 0.02).rotateZ(((i + 0.5) * VUELTA) / 12)
      ),
    ],
  ],
]);
/** Disco: lleva el giro del motor a la flecha de entrada cuando el plato lo aprieta. */
const disco = lista(() => [
  [
    "detalle",
    Array.from({ length: 10 }, (_, i) =>
      caja([0.68, 1.22], [-0.27, 0.27], [-2.86, -2.785], 0.03).rotateZ((i * VUELTA) / 10)
    ),
  ],
  [
    "tapa",
    [
      haciaZ(anillo([RADIO_FLECHA - 0.02, 1.0], [-2.84, -2.79], 0.01)),
      cilZ(0.3, [-3.0, -2.82], [0, 0], 0.03),
    ],
  ],
]);
const plato = lista(() => [["tapa", [haciaZ(anillo([0.5, 1.25], [-3.0, -2.87], 0.03))]]]);

// ---- Diferencial ----

/** Corona, canasta abierta y los engranes de adentro. Derecho, todo gira junto. */
const diferencial = lista(() => {
  const medio = -4.32;
  /** Cono de un engrane de adentro: su punta mira al centro. */
  const cono = () =>
    tornear([
      [0.12, 0],
      [0.12, 0.1],
      [0.36, 0.31, 0.02],
      [0.4, 0.31, 0.01],
      [0.4, 0],
    ]);
  const ranuras = () =>
    Array.from({ length: 9 }, (_, i) =>
      caja([-0.02, 0.02], [-0.022, 0.022], [-0.15, 0.15], 0.01)
        .rotateY(0.86)
        .translate(0.25, 0, 0.212)
        .rotateX((i * VUELTA) / 9)
    );
  const satelite = () => [cono(), ...ranuras()];
  return [
    ["detalle", [engrane(final.salida, MODULO_FINAL, Z.final, 6)]],
    [
      "cuerpo",
      [
        cilZ(0.62, [-3.96, -3.85], [0, 0], 0.03),
        cilZ(0.55, [-4.8, -4.7], [0, 0], 0.03),
        caja([-0.17, 0.17], [0.43, 0.55], [-4.72, -3.94], 0.03),
        caja([-0.17, 0.17], [-0.55, -0.43], [-4.72, -3.94], 0.03),
        cilZ(0.2, [-4.95, -4.72], [0, 0], 0.03),
        cilZ(0.2, [-3.9, -3.4], [0, 0], 0.03),
      ],
    ],
    [
      "tapa",
      [
        ...satelite().map((g) => haciaZ(g).translate(0, 0, medio)),
        ...satelite().map((g) => haciaZ(g).rotateY(Math.PI).translate(0, 0, medio)),
      ],
    ],
    [
      "oscuro",
      [
        cilY(0.05, [-0.5, 0.5], [0, medio], 0.01),
        ...satelite().map((g) => haciaY(g).translate(0, 0, medio)),
        ...satelite().map((g) => haciaY(g).rotateX(Math.PI).translate(0, 0, medio)),
      ],
    ],
  ];
});

// ---- Flechas: del diferencial a cada llanta ----

/** Del diferencial (`desde`) a la rueda, a lo largo de +Z y con el origen en el centro del carro. */
const partesFlecha = (desde: number) => {
  const junta = 5.8; // donde termina la junta de afuera
  const cara = RUEDA.lado + LLANTA.rin.apoyo - 0.005;
  /** Fuelle de hule: tres pliegues que se van angostando. */
  const fuelle = (de: number, a: number) => {
    const pliegues = 3;
    const paso = (a - de) / pliegues;
    return haciaZ(
      tornear([
        [de, 0.1],
        ...Array.from({ length: pliegues }, (_, i): Esquina[] => {
          const r = 0.34 - 0.05 * i;
          return [
            [de + paso * i, r - 0.07],
            [de + paso * (i + 0.45), r, 0.02],
          ];
        }).flat(),
        [a, 0.17],
        [a, 0.1],
      ])
    );
  };
  const vaso = (z: Tramo) => [
    cilZ(0.3, z, [0, 0], 0.04),
    // Tres lomos, para que se note que gira
    ...[0, 1, 2].map((i) =>
      caja([0.2, 0.37], [-0.13, 0.13], z, 0.05).rotateZ((i * VUELTA) / 3 + 0.5)
    ),
  ];
  return {
    metal: [
      cilZ(0.12, [desde + 0.3, junta - 0.3], [0, 0], 0),
      ...vaso([desde, desde + 0.4]),
      ...vaso([junta - 0.4, junta]),
    ],
    hule: [
      fuelle(desde + 0.4, desde + 0.72),
      fuelle(-(junta - 0.4), -(junta - 0.72)).rotateY(Math.PI),
    ],
    maza: [
      cilZ(0.32, [junta - 0.02, cara - 0.1], [0, 0], 0.03),
      cilZ(0.66, [cara - 0.12, cara], [0, 0], 0.02),
      cilZ(0.32, [cara - 0.02, cara + 0.1], [0, 0], 0.03),
    ],
  };
};
/** Dónde sale cada una del diferencial, medido desde el centro del carro. */
const SALIDAS = { conductor: 4.08, pasajero: -2.46 } as const;
const flechas = lista(() => {
  const lados = [
    partesFlecha(SALIDAS.pasajero),
    (({ metal, hule, maza }) => {
      const voltear = (partes: BufferGeometry[]) => partes.map((g) => g.rotateY(Math.PI));
      return { metal: voltear(metal), hule: voltear(hule), maza: voltear(maza) };
    })(partesFlecha(SALIDAS.conductor)),
  ];
  return [
    ["detalle", lados.flatMap(({ metal }) => metal)],
    ["hule", lados.flatMap(({ hule }) => hule)],
    ["oscuro", lados.flatMap(({ maza }) => maza)],
  ];
});

// ---- La caja, abierta por arriba, por el frente y por atrás ----

const PARED = { entrada: 1.62, diferencial: 1.21, desde: 335, hasta: 205 } as const;
/** Punto a la distancia `r` de un eje. En grados. */
const desde = ([x, y]: Eje, r: number, grados: number): Eje => [
  x + r * Math.cos((grados * Math.PI) / 180),
  y + r * Math.sin((grados * Math.PI) / 180),
];
/** Media cáscara que rodea por abajo a la entrada y al diferencial. */
const cascara = (z: Tramo, grosor: Record<"entrada" | "diferencial", number>) => {
  const { entrada: a, diferencial: b } = PARED;
  const [x, y] = DIFERENCIAL;
  const tramo = (eje: Eje, r: number, de: number, hasta: number) => {
    const n = Math.ceil((vueltas(r) * (de - hasta)) / 360);
    return Array.from({ length: n + 1 }, (_, i) => desde(eje, r, de + ((hasta - de) * i) / n));
  };
  const orilla = (ra: number, rb: number) => {
    // Donde la recta que toca a los dos círculos deja a cada uno
    const union =
      ((Math.atan2(y, x) + Math.acos((ra - rb) / Math.hypot(x, y))) * 180) / Math.PI + 360;
    return [
      ...tramo(ENTRADA, ra, PARED.desde, union),
      ...tramo(DIFERENCIAL, rb, union, PARED.hasta),
    ];
  };
  const puntos = [
    ...orilla(a, b),
    ...orilla(a + grosor.entrada, b + grosor.diferencial).reverse(),
  ].map(([u, v]) => new Vector2(u, v));
  return suavizar(extruir(puntos.reverse(), z[0], z[1], 0.02));
};
/** Aro que carga a una flecha. */
const apoyo = ([x, y]: Eje, hueco: number, z: Tramo) =>
  haciaZ(anillo([hueco, 0.36], z, 0.02)).translate(x, y, 0);
/** Brazo de un aro a otro punto de la caja, sin llegar a la flecha. */
const brazo = (de: Eje, a: Eje, z: number, falta: number) => {
  const largo = Math.hypot(a[0] - de[0], a[1] - de[1]);
  const en = (d: number): Punto => [
    de[0] + ((a[0] - de[0]) * d) / largo,
    de[1] + ((a[1] - de[1]) * d) / largo,
    z,
  ];
  return barra(en(0.32), en(largo - falta), 0.075);
};
const cuerpo = lista(() => {
  const [adentro, afuera, centro] = [-3.48, -5.26, -4.9];
  const z = (medio: number): Tramo => [medio - 0.055, medio + 0.055];
  const hueco = RADIO_FLECHA + 0.012;
  const abajo = desde(ENTRADA, PARED.entrada + 0.06, 300);
  const atras = desde(DIFERENCIAL, PARED.diferencial, 235);
  return [
    [
      "cuerpo",
      [
        cascara([-5.45, -2.7], { entrada: 0.12, diferencial: 0.06 }),
        cascara([-2.76, -2.62], { entrada: 0.32, diferencial: 0.06 }),
      ],
    ],
    [
      "oscuro",
      [
        ...[adentro, afuera].flatMap((medio) => [
          apoyo(ENTRADA, hueco, z(medio)),
          apoyo(SECUNDARIA, hueco, z(medio)),
          brazo(ENTRADA, SECUNDARIA, medio, 0.32),
          brazo(ENTRADA, abajo, medio, 0),
        ]),
        ...[adentro, centro].flatMap((medio) => [
          apoyo(DIFERENCIAL, 0.212, z(medio)),
          brazo(DIFERENCIAL, atras, medio, 0),
        ]),
      ],
    ],
  ];
});

// ---- Movimiento ----

export type EstadoCaja = {
  /** De 0 (detenido) a 1 (a su paso). */
  rapidez: number;
  /** De 0 (primera) a 1 (segunda). */
  cambio: number;
  /** Segundos que lleva a su paso en primera; antes de cambiar hay que verla trabajar. */
  enPrimera: number;
  /** Segundos que le quedan de girar cuando ya se regresó a primera. */
  falta: number;
  /** Ángulos en Z, en radianes. Hacia adelante, los del motor van en negativo. */
  motor: number;
  entrada: number;
  secundaria: number;
};
export const ESTADO_CAJA: EstadoCaja = {
  rapidez: 0,
  cambio: 0,
  enPrimera: 0,
  falta: 0,
  motor: 0,
  entrada: 0,
  secundaria: 0,
};
const RITMO = {
  motor: PASO_MOTOR,
  arranca: 0.6,
  antes: 2.6, // en primera, antes de cambiar
  cambia: 1.8,
  despues: 4, // en primera, después de regresar
  para: 0.9, // lo último de lo anterior: se detiene solo
} as const;

/** Abre el clutch, pasa el collarín y lo vuelve a cerrar: en ese orden, de ida y de regreso. */
export const pasosDelCambio = (cambio: number) => ({
  clutch: rampa(0, 0.2, cambio) * (1 - rampa(0.8, 1, cambio)),
  collarin: 0.5 * rampa(0.2, 0.45, cambio) + 0.5 * rampa(0.55, 0.8, cambio),
});
/** Rapidez de cada flecha, como parte de la del motor. */
export const rapideces = (cambio: number) => {
  const secundaria =
    1 / RELACION.primera + (1 / RELACION.segunda - 1 / RELACION.primera) * rampa(0.8, 1, cambio);
  const relacion =
    RELACION.primera + (RELACION.segunda - RELACION.primera) * rampa(0.45, 0.55, cambio);
  return { secundaria, entrada: secundaria * relacion };
};

export const avanzarCaja = (e: EstadoCaja, activo: boolean, dt: number): EstadoCaja => {
  if (quietoCaja(e, activo)) return e;
  const { arranca, antes, cambia, despues, para } = RITMO;
  let { rapidez, cambio, enPrimera, falta } = e;
  if (activo) {
    rapidez = hacia(rapidez, 1, dt / arranca);
    if (rapidez === 1) enPrimera += dt;
    if (enPrimera >= antes) cambio = hacia(cambio, 1, dt / cambia);
    falta = cambio > 0 ? despues : para;
  } else if (cambio > 0) cambio = hacia(cambio, 0, dt / cambia);
  else {
    falta = Math.max(0, falta - dt);
    rapidez = falta > para ? hacia(rapidez, 1, dt / arranca) : Math.min(rapidez, falta / para);
    if (rapidez === 0) enPrimera = 0;
  }
  const paso = ((e.rapidez + rapidez) / 2) * dt * RITMO.motor;
  const r = rapideces((e.cambio + cambio) / 2);
  return {
    rapidez,
    cambio,
    enPrimera,
    falta,
    motor: e.motor - paso,
    entrada: e.entrada - paso * r.entrada,
    secundaria: e.secundaria + paso * r.secundaria,
  };
};
export const quietoCaja = ({ rapidez, cambio, falta }: EstadoCaja, activo: boolean) =>
  !activo && rapidez === 0 && cambio === 0 && falta === 0;

/** Ángulo de un engrane para que sus dientes entren en los huecos del que lo mueve. */
const embona = (de: Eje, a: Eje, { entrada, salida }: { entrada: number; salida: number }) => {
  const hacia = Math.atan2(a[1] - de[1], a[0] - de[0]);
  return (angulo: number) =>
    hacia + Math.PI - Math.PI / salida - ((angulo - hacia) * entrada) / salida;
};
const conPrimera = embona(ENTRADA, SECUNDARIA, primera);
const conSegunda = embona(ENTRADA, SECUNDARIA, segunda);
const conCorona = embona(SECUNDARIA, DIFERENCIAL, final);
/** Lo que han girado las llantas. */
export const giroLlantas = ({ secundaria }: EstadoCaja) => conCorona(secundaria) - conCorona(0);

// ---- Lo que se dibuja ----

type Parte = ParteDe<EstadoCaja>;
const enCaja = ([x, y]: Eje, giro: number, z = 0): LugarEnCarro => ({
  en: [LUGAR_MOTOR[0] + x, LUGAR_MOTOR[1] + y, LUGAR_MOTOR[2] + z],
  giro,
});
const movil = (
  nombre: string,
  trozos: Parte["trozos"],
  lugar: (estado: EstadoCaja) => LugarEnCarro
): Parte => ({ nombre, trozos, mueve: true, lugares: (estado) => [lugar(estado)] });
const enCollarin = ({ cambio }: EstadoCaja) =>
  COLLARIN.primera + (COLLARIN.segunda - COLLARIN.primera) * pasosDelCambio(cambio).collarin;
const abierto = ({ cambio }: EstadoCaja) => -ABRE * pasosDelCambio(cambio).clutch;

export const PIEZAS_CAJA = {
  cuerpoCaja: [
    { nombre: "caja", trozos: cuerpo, mueve: false, lugares: () => [enCaja(ENTRADA, 0)] },
  ],
  clutch: [
    movil("volante", volante, (e) => enCaja(ENTRADA, e.motor)),
    movil("disco del clutch", disco, (e) => enCaja(ENTRADA, e.entrada, abierto(e))),
    movil("plato del clutch", plato, (e) => enCaja(ENTRADA, e.motor, 2 * abierto(e))),
  ],
  engranes: [
    movil("flecha de entrada", flechaEntrada, (e) => enCaja(ENTRADA, e.entrada)),
    movil("flecha secundaria", flechaSecundaria, (e) => enCaja(SECUNDARIA, e.secundaria)),
    movil("engrane de primera", engranePrimera, (e) => enCaja(SECUNDARIA, conPrimera(e.entrada))),
    movil("engrane de segunda", engraneSegunda, (e) => enCaja(SECUNDARIA, conSegunda(e.entrada))),
    movil("collarín", collarin, (e) => enCaja(SECUNDARIA, e.secundaria, enCollarin(e))),
    movil("horquilla de cambios", horquilla, (e) => enCaja(SECUNDARIA, 0, enCollarin(e))),
  ],
  diferencial: [
    movil("diferencial", diferencial, (e) => enCaja(DIFERENCIAL, conCorona(e.secundaria))),
  ],
  flechas: [
    movil("flechas", flechas, (e) => ({
      en: [RUEDA.adelante, RUEDA.altura, 0],
      giro: giroLlantas(e),
    })),
  ],
} as const satisfies Record<string, readonly Parte[]>;
