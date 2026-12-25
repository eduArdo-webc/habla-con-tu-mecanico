import {
  BoxGeometry,
  CatmullRomCurve3,
  CubicBezierCurve,
  ShapeGeometry,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import {
  anillo,
  caja,
  cilX,
  cilY,
  cilZ,
  haciaZ,
  manguera,
  type Punto,
  type Tramo,
} from "./basicas";
import { vueltas } from "./detalle";
import { contorno, extruir, soldar, suavizar, tornear, type Esquina } from "./formas";
import { LUGARES_LLANTAS } from "./llanta";
import { LLANTA, RUEDA } from "./medidas";
import type { LugarEnCarro, ParteDe } from "./partes";
import { lista } from "./pinceles";
import { rampa } from "./superficie";
import { partesMangueta } from "./suspension";

// Frenos: el pedal, el líquido y un freno completo en la rueda de adelante del conductor.
//
// Lo de la rueda se dibuja como en la lección de frenos: X es el eje de la rueda y crece hacia
// afuera del carro, el 0 es el centro del disco y el cáliper va hacia +Z. Al final `haciaZ` lo pasa
// a los ejes del carro, del lado del pasajero, y el del conductor es su reflejo (escala -1 en Z).
// Ahí el cáliper queda atrás del eje de la rueda.

const EN: Punto = [RUEDA.adelante, RUEDA.altura, -RUEDA.lado];
/** La llanta que hay que esconder para que se vea el freno. */
export const LLANTA_ESCONDIDA = LUGARES_LLANTAS.find(
  ({ en }) => en[0] === RUEDA.adelante && en[2] < 0
)!;

const VUELTA = 2 * Math.PI;

// ---- Medidas ----

const DISCO = { radio: 1.475, dentro: 0.865, grosor: 0.25, hueco: 0.08, aletas: 32 } as const;
const CAMPANA = { radio: 0.78, dentro: 0.7, frente: LLANTA.rin.apoyo, fondo: 0.325 } as const;
const MAZA = { radio: 0.335, brida: [0.2, 0.318] as Tramo } as const;
const BALATA = { pasta: 0.1, placa: 0.06, angulos: [0.5, 0.545] } as const;
/** Separación entre balata y disco con el pedal suelto. Exagerada: de verdad son décimas de mm. */
export const HOLGURA = 0.18;
const CARA = DISCO.grosor / 2;
/** Lo que se dejan entre sí las piezas que se empujan, para que sus colores no se peleen. */
const ROCE = 0.002;

const CALIPER = {
  angulo: 0.34,
  centro: 1.18, // del eje de la rueda al eje del pistón
  vaso: { radio: 0.4, desde: -1.32, hasta: -0.62 },
  barreno: { radio: 0.276, desde: -1.22 },
  brazo: [-0.9, -0.62] as Tramo, // del lado del carro
  dedos: [0.337, 0.545] as Tramo, // del lado de la llanta
  puente: [1.54, 1.72] as Tramo,
  oreja: [-0.76, -0.62] as Tramo,
  conexion: { r: 1.18, y: -0.2, radio: 0.15, largo: 0.36 },
} as const;
const PISTON = { radio: 0.262, largo: 0.56 } as const;
const SOPORTE = { angulo: 0.655, medio: 0.07, perno: 1.61 } as const;

// ---- Formas que solo usan los frenos ----

/** Rebanada de anillo alrededor de X: entre dos radios, dos ángulos y dos lugares en X. */
const sector = (
  [r0, r1]: Tramo,
  [t0, t1]: Tramo,
  [x0, x1]: Tramo,
  bisel: number,
  huecos: Vector2[][] = []
) => {
  const n = Math.max(2, Math.ceil(((t1 - t0) * vueltas(r1)) / VUELTA));
  const arco = (r: number, de: number, a: number) =>
    Array.from({ length: n + 1 }, (_, i): Esquina => {
      const t = de + ((a - de) * i) / n;
      return [-r * Math.cos(t), r * Math.sin(t)];
    });
  const puntos = contorno([...arco(r1, t0, t1), ...arco(r0, t1, t0)]);
  return suavizar(extruir(puntos, x0, x1, bisel, huecos).rotateY(Math.PI / 2));
};
/** Contorno de un hoyo redondo, en el mismo plano que `sector`. */
const hoyo = (radio: number, distancia: number, angulo: number) => {
  const lados = vueltas(radio);
  return Array.from(
    { length: lados },
    (_, i) =>
      new Vector2(
        radio * Math.cos((i * VUELTA) / lados) - distancia * Math.cos(angulo),
        radio * Math.sin((i * VUELTA) / lados) + distancia * Math.sin(angulo)
      )
  );
};

/** Parte una pieza en y = 0 y se queda con lo de abajo, para enseñarla por dentro. */
const cortar = (forma: BufferGeometry) => {
  const suelta = forma.index ? forma.toNonIndexed() : forma;
  const p = suelta.getAttribute("position").array;
  const n = suelta.getAttribute("normal").array;
  const [puntos, normales]: [number[], number[]] = [[], []];
  for (let i = 0; i < p.length; i += 9) {
    const tres = [i, i + 3, i + 6].map((k) => [p[k], p[k + 1], p[k + 2], n[k], n[k + 1], n[k + 2]]);
    const queda = tres.flatMap((a, k) => {
      const b = tres[(k + 1) % 3];
      const salen = a[1] <= 0 ? [a] : [];
      if (a[1] <= 0 !== b[1] <= 0) {
        const f = a[1] / (a[1] - b[1]);
        salen.push(a.map((v, e) => (e === 1 ? 0 : v + (b[e] - v) * f)));
      }
      return salen;
    });
    for (let k = 2; k < queda.length; k++)
      for (const v of [queda[0], queda[k - 1], queda[k]]) {
        puntos.push(v[0], v[1], v[2]);
        normales.push(v[3], v[4], v[5]);
      }
  }
  return soldar(puntos, normales);
};
/** Cara plana del corte, en y = 0, con su contorno en [x, z]. */
const caraDelCorte = (esquinas: readonly Esquina[]) =>
  new ShapeGeometry(new Shape(contorno(esquinas.map(([x, z, r]): Esquina => [x, -z, r])))).rotateX(
    -Math.PI / 2
  );

/** Líquido de 1 de largo, cortado a la mitad; se estira para llenar lo que deja el émbolo. */
const partesLiquido = (radio: number) => {
  const r = radio - 0.006;
  // Un pelo abajo del corte del metal, para que no se peleen los colores
  const abajo = -0.004;
  return [
    cortar(cilX(r, [0, 1], [0, 0], 0)).translate(0, abajo, 0),
    caraDelCorte([
      [0, -r],
      [1, -r],
      [1, r],
      [0, r],
    ]).translate(0, abajo, 0),
  ];
};

const enCarro = (partes: BufferGeometry[]) => partes.map((g) => haciaZ(g));

// ---- Disco ----

/** Cara de fricción con hoyos: así se nota que el disco gira. */
const partesDisco = () => {
  const { radio, dentro, grosor, hueco, aletas } = DISCO;
  const aro = (r: number) => {
    const lados = vueltas(r);
    return Array.from(
      { length: lados },
      (_, i) => new Vector2(r * Math.cos((i * VUELTA) / lados), r * Math.sin((i * VUELTA) / lados))
    );
  };
  const hoyos = Array.from({ length: 5 }, (_, i) =>
    [1.0, 1.17, 1.34].map((r, k) => hoyo(0.05, r, (i * VUELTA) / 5 + k * 0.2))
  ).flat();
  const cara = suavizar(
    extruir(aro(radio), hueco / 2, grosor / 2, 0.012, [aro(dentro), ...hoyos]).rotateY(Math.PI / 2)
  );
  const largo = radio - dentro - 0.03;
  return [
    cara,
    cara.clone().rotateY(Math.PI),
    ...Array.from({ length: aletas }, (_, i) =>
      new BoxGeometry(hueco + 0.01, 0.06, largo)
        .translate(0, 0, radio - 0.006 - largo / 2)
        .rotateX(((i + 0.5) * VUELTA) / aletas)
    ),
  ];
};
/** Sale de la cara de afuera y se apoya en la maza. */
const partesCampana = () => {
  const atras = DISCO.hueco / 2 + 0.005;
  const cuello = CARA - 0.012;
  const centro = MAZA.radio - 0.02;
  return [
    tornear([
      [atras, DISCO.dentro + 0.02],
      [cuello, DISCO.dentro + 0.02],
      [cuello, CAMPANA.radio, 0.02],
      [CAMPANA.frente, CAMPANA.radio, 0.045],
      [CAMPANA.frente, centro],
      [CAMPANA.fondo, centro],
      [CAMPANA.fondo, CAMPANA.dentro],
      [atras, CAMPANA.dentro],
    ]),
  ];
};
const disco = lista(() => [
  ["detalle", enCarro(partesDisco())],
  ["cuerpo", enCarro(partesCampana())],
]);
const maza = lista(() => [
  [
    "oscuro",
    enCarro([
      cilX(MAZA.radio, [-0.5, 0.47], [0, 0], 0.03),
      cilX(0.66, MAZA.brida, [0, 0], 0.02),
      ...Array.from({ length: 5 }, (_, i) =>
        cilX(0.06, [MAZA.brida[0], 0.7], [0, LLANTA.rin.birlos], 0.02).rotateX((i * VUELTA) / 5)
      ),
    ]),
  ],
]);

// ---- Balata: la cara de la pasta queda en x = 0 y la placa hacia +x ----

const balata = lista(() => {
  const { pasta, placa, angulos } = BALATA;
  const radios: Tramo = [0.905, 1.445];
  return [
    [
      "pasta",
      enCarro([
        sector(radios, [0.018, angulos[0]], [0, pasta], 0.018),
        sector(radios, [-angulos[0], -0.018], [0, pasta], 0.018),
      ]),
    ],
    [
      "oscuro",
      enCarro([sector([0.89, 1.46], [-angulos[1], angulos[1]], [pasta, pasta + placa], 0.012)]),
    ],
  ];
});

// ---- Cáliper sin su mitad de arriba ----

const partesCaliper = () => {
  const { angulo, centro, vaso, barreno, brazo, dedos, puente, oreja, conexion: c } = CALIPER;
  const mitad = (radios: Tramo, x: Tramo, huecos?: Vector2[][]) =>
    cortar(sector(radios, [-angulo, angulo], x, 0.04, huecos));
  return [
    // El brazo lleva el hoyo por donde sale el pistón
    mitad([0.8, puente[1]], brazo, [hoyo(barreno.radio + 0.03, centro, 0)]),
    mitad(puente, [brazo[1] - 0.06, dedos[1]]),
    mitad([0.99, puente[1]], dedos),
    cortar(
      tornear([
        [vaso.desde, 0],
        [vaso.desde, vaso.radio, 0.06],
        [vaso.hasta, vaso.radio, 0.02],
        [vaso.hasta, barreno.radio],
        [barreno.desde, barreno.radio],
        [barreno.desde, 0],
      ]).translate(0, 0, centro)
    ),
    // Oreja que corre sobre el perno del soporte
    sector([1.5, 1.71], [-0.72, -0.3], oreja, 0.03),
    // Aquí se conecta la manguera
    cilX(c.radio, [vaso.desde - c.largo, vaso.desde + 0.05], [c.y, c.r], 0.03),
  ];
};
/** Lo que se ve en el corte: el cilindro con su barreno, el brazo, el puente y los dedos. */
const caraCaliper = () => {
  const { centro, vaso, barreno, dedos, puente } = CALIPER;
  return caraDelCorte([
    [vaso.desde, centro - vaso.radio, 0.06],
    [vaso.hasta, centro - vaso.radio, 0.02],
    [vaso.hasta, centro - barreno.radio],
    [barreno.desde, centro - barreno.radio],
    [barreno.desde, centro + barreno.radio],
    [vaso.hasta, centro + barreno.radio],
    [vaso.hasta, puente[0]],
    [dedos[0], puente[0]],
    [dedos[0], 0.99, 0.04],
    [dedos[1], 0.99, 0.04],
    [dedos[1], puente[1], 0.04],
    [CALIPER.brazo[0], puente[1], 0.04],
    [CALIPER.brazo[0], centro + vaso.radio],
    [vaso.desde, centro + vaso.radio, 0.06],
  ]);
};
const caliper = lista(() => [
  ["cuerpo", enCarro(partesCaliper())],
  ["detalle", enCarro([caraCaliper()])],
]);
/** Pistón con la cara que empuja en x = 0. */
const piston = lista(() => [
  ["tapa", enCarro([cilX(PISTON.radio, [-PISTON.largo, 0], [0, CALIPER.centro], 0.03)])],
]);
const liquidoCaliper = lista(() => [
  [
    "hule",
    enCarro(partesLiquido(CALIPER.barreno.radio).map((g) => g.translate(0, 0, CALIPER.centro))),
  ],
]);

// ---- Soporte: la parte fija. Solo lleva el brazo de abajo, como el cáliper ----

const soporte = lista(() => {
  const { angulo, medio, perno } = SOPORTE;
  const t: Tramo = [-angulo - medio, -angulo + medio];
  return [
    [
      "oscuro",
      enCarro([
        sector([1.53, 1.7], t, [-0.47, 0.34], 0.025),
        sector([0.62, 1.7], t, [-0.47, -0.31], 0.025), // del lado del carro
        sector([1.0, 1.7], t, [0.17, 0.34], 0.025), // del lado de la llanta
        sector([0.6, 0.755], [-0.72, 0.72], [-0.5, -0.33], 0.025),
        sector([0.37, 0.74], [-0.45, 0.45], [-0.62, -0.36], 0.03),
        cilX(0.42, [-0.88, -0.52], [0, 0], 0.05),
      ]),
    ],
    [
      "detalle",
      enCarro([
        cilX(0.048, [-0.93, -0.4], [-perno * Math.sin(angulo), perno * Math.cos(angulo)], 0.015),
      ]),
    ],
  ];
});
/** La misma que lleva la suspensión: si se dibujan los dos sistemas, con una basta. */
const mangueta = lista(() => [["oscuro", partesMangueta()]]);

/** Freno muy sencillo para las otras tres ruedas; casi todo lo tapa la llanta. */
const frenoLigero = lista(() => {
  const s = (radios: Tramo, x: Tramo) => sector(radios, [-0.45, 0.45], x, 0);
  return [
    [
      "detalle",
      enCarro([
        tornear([
          [-CARA, 0.8],
          [-CARA, DISCO.radio],
          [CARA, DISCO.radio],
          [CARA, CAMPANA.radio],
          [CAMPANA.frente - 0.005, CAMPANA.radio],
          // La maza asoma por el centro del rin
          [CAMPANA.frente - 0.005, MAZA.radio],
          [0.47, MAZA.radio],
          [0.47, 0],
          [0.3, 0],
          [0.3, 0.7],
          [0, 0.7],
          [0, 0.8],
        ]),
      ]),
    ],
    [
      "cuerpo",
      enCarro([
        s([0.92, 1.72], [-0.55, -0.16]),
        s([1.54, 1.72], [-0.2, 0.2]),
        s([0.99, 1.72], [0.16, 0.5]),
      ]),
    ],
  ];
});

// ---- Pedal y cilindro maestro ----

/** Perno del que cuelga el pedal, y el mismo pedal de la lección al doble. */
const PEDAL = {
  perno: [8.45, 6.35, -3.5] as Punto,
  tamano: 2,
  punta: [0.44, -1.1],
  inclina: (34 * Math.PI) / 180,
  recorrido: (21 * Math.PI) / 180,
} as const;
/** Donde el pedal empuja la varilla, medido desde el perno. */
const EMPUJE = { x: -0.01, y: -1.05 } as const;
const MAESTRO = {
  y: PEDAL.perno[1] - 1.02,
  z: PEDAL.perno[2],
  x: [9.2, 11.0] as Tramo,
  radio: 0.38,
  barreno: { radio: 0.27, hasta: 10.86 },
} as const;
const VARILLA = { largo: 1.12, radio: 0.08 } as const;
const PARED: Tramo = [9.06, 9.2]; // la placa que separa la cabina del motor

const lamina = (puntos: Vector2[], medio: number, z = 0) =>
  suavizar(extruir(puntos, z - medio, z + medio, 0.02));
const redondo = (radio: number) => {
  const lados = vueltas(radio);
  return Array.from(
    { length: lados },
    (_, i) =>
      new Vector2(radio * Math.cos((i * VUELTA) / lados), radio * Math.sin((i * VUELTA) / lados))
  );
};
/** El pie empuja hacia el frente del carro: por eso todo va volteado respecto a la lección. */
const partesPedal = () => {
  const { tamano: k, punta, inclina } = PEDAL;
  const [px, py] = [-punta[0] * k, punta[1] * k];
  const curva = new CubicBezierCurve(
    new Vector2(0, 0),
    new Vector2(0.04 * k, -0.62 * k),
    new Vector2(-0.02 * k, -0.86 * k),
    new Vector2(px + 0.03 * k, py - 0.02 * k)
  );
  const pasos = 14;
  const orilla = (lado: 1 | -1) =>
    Array.from({ length: pasos + 1 }, (_, i) => {
      const { x, y } = curva.getTangent(i / pasos);
      const medio = (0.085 - 0.02 * (i / pasos)) * 1.7;
      return curva.getPoint(i / pasos).add(new Vector2(-y, x).multiplyScalar(lado * medio));
    });
  const enLaPunta = (g: BufferGeometry) => g.rotateZ(-inclina).translate(px, py, 0);
  return {
    brazo: [
      lamina([...orilla(1), ...orilla(-1).reverse()], 0.09),
      lamina(redondo(0.24), 0.14),
      // Horquillita que abraza la varilla
      cilZ(0.07, [-0.24, 0.24], [EMPUJE.x, EMPUJE.y], 0.02),
    ],
    zapata: enLaPunta(caja([-0.11, 0.11], [-0.46, 0.46], [-0.55, 0.55], 0.08)),
    rayas: [-0.27, -0.09, 0.09, 0.27].map((y) =>
      enLaPunta(caja([-0.15, -0.07], [y - 0.042, y + 0.042], [-0.42, 0.42], 0.03))
    ),
  };
};
const pedal = lista(() => {
  const { brazo, zapata, rayas } = partesPedal();
  return [
    ["cuerpo", [zapata], brazo],
    ["detalle", rayas],
  ];
});
const varilla = lista(() => [
  [
    "detalle",
    [
      cilX(VARILLA.radio, [0.05, VARILLA.largo], [0, 0], 0.03),
      haciaZ(anillo([0.082, 0.16], [-0.2, -0.11], 0.02)),
      haciaZ(anillo([0.082, 0.16], [0.11, 0.2], 0.02)),
      caja([0.1, 0.28], [-0.09, 0.09], [-0.2, 0.2], 0.04),
    ],
  ],
]);
const soportePedal = lista(() => {
  const [x, y, z] = PEDAL.perno;
  const oreja = (lado: 1 | -1) =>
    lamina(
      contorno([
        [x - 0.26, y - 0.26, 0.2],
        [PARED[0] + 0.04, y - 0.4],
        [PARED[0] + 0.04, y + 0.4],
        [x - 0.26, y + 0.26, 0.2],
      ]),
      0.045,
      z + lado * 0.24
    );
  // Placa con el hoyo por donde pasa la varilla, dibujada en [-z, y]
  const placa = contorno([
    [-z - 0.62, MAESTRO.y - 0.6, 0.1],
    [-z + 0.62, MAESTRO.y - 0.6, 0.1],
    [-z + 0.62, y + 0.5, 0.1],
    [-z - 0.62, y + 0.5, 0.1],
  ]);
  const paso = redondo(0.24).map((p) => p.add(new Vector2(-z, MAESTRO.y)));
  return [
    [
      "oscuro",
      [
        oreja(1),
        oreja(-1),
        suavizar(extruir(placa, PARED[0], PARED[1], 0.03, [paso]).rotateY(Math.PI / 2)),
      ],
    ],
    ["detalle", [cilZ(0.09, [z - 0.36, z + 0.36], [x, y], 0.03)]],
  ];
});

/** Cilindro maestro cortado del lado del conductor, para ver cómo se empuja el líquido. */
const maestro = lista(() => {
  const { x, y, z, radio, barreno } = MAESTRO;
  const perfil = (r: 1 | -1): Esquina[] => [
    [x[0], r * barreno.radio],
    [x[0], r * (radio + 0.14), 0.02],
    [x[0] + 0.12, r * (radio + 0.14), 0.02],
    [x[0] + 0.12, r * radio],
    [x[1], r * radio, 0.06],
  ];
  const enLugar = (g: BufferGeometry) => g.rotateX(-Math.PI / 2).translate(0, y, z);
  return [
    [
      "cuerpo",
      [
        enLugar(
          cortar(
            tornear([...perfil(1), [x[1], 0], [barreno.hasta, 0], [barreno.hasta, barreno.radio]])
          )
        ),
        // Depósito, montado en la mitad que quedó
        caja([9.75, 10.75], [y + 0.5, y + 0.92], [z - 0.1, z + 0.7], 0.1),
        cilY(0.12, [y + 0.28, y + 0.55], [10.0, z + 0.2], 0.02),
        cilY(0.12, [y + 0.28, y + 0.55], [10.5, z + 0.2], 0.02),
        // Salida del líquido
        cilX(0.17, [x[1] - 0.03, x[1] + 0.16], [y, z + 0.01], 0.03),
      ],
    ],
    [
      "detalle",
      [
        enLugar(
          caraDelCorte([
            ...perfil(1),
            ...perfil(-1).reverse(),
            [barreno.hasta, -barreno.radio],
            [barreno.hasta, barreno.radio],
          ])
        ),
      ],
    ],
    ["oscuro", [cilY(0.24, [y + 0.88, y + 1.04], [10.25, z + 0.3], 0.04)]],
  ];
});
/** Émbolo que empuja la varilla: su cara queda en x = 0. */
const EMBOLO = 0.26;
const embolo = lista(() => [
  ["tapa", [cilX(MAESTRO.barreno.radio - 0.014, [-EMBOLO, 0], [0, 0], 0.03)]],
]);
const liquidoMaestro = lista(() => [
  ["hule", partesLiquido(MAESTRO.barreno.radio).map((g) => g.rotateX(-Math.PI / 2))],
]);

// ---- El tubo y sus fichas ----

const Z_CONEXION = -(RUEDA.lado + CALIPER.vaso.desde - CALIPER.conexion.largo);
const [X_CONEXION, Y_CONEXION] = [EN[0] - CALIPER.conexion.r, EN[1] + CALIPER.conexion.y];
/** Sale del cilindro maestro, cruza la pared del hueco de la llanta y llega al cáliper. */
const CAMINO: Punto[] = [
  [11.05, MAESTRO.y, MAESTRO.z + 0.01],
  [11.35, 5.24, -3.55],
  [11.42, 4.98, -3.95],
  [11.1, 4.78, -4.4],
  [10.45, 4.62, -4.72],
  [9.85, 4.25, -4.92],
  [9.62, 3.68, -4.86],
  [X_CONEXION - 0.02, 3.18, -4.9],
  [X_CONEXION, Y_CONEXION, Z_CONEXION - 0.02],
  [X_CONEXION, Y_CONEXION, Z_CONEXION - 0.26],
];
const TUBO = 0.085;
const tubo = lista(() => [["tapa", manguera(CAMINO, TUBO)]]);

const FICHA = { radio: 0.15, cada: 0.95, puntas: 0.4 } as const;
const curva = new CatmullRomCurve3(
  CAMINO.map((p) => new Vector3(...p)),
  false,
  "catmullrom",
  0.5
);
const LARGO_TUBO = curva.getLength();
/** El tramo por donde se ven: ni dentro del cilindro maestro ni de la conexión del cáliper. */
const TRAMO: Tramo = [0.32, LARGO_TUBO - 0.42];
const FICHAS = Math.ceil((TRAMO[1] - TRAMO[0]) / FICHA.cada) + 1;
const ficha = lista(() => [["detalle", [new SphereGeometry(FICHA.radio, 14, 9)]]]);
const lugaresFichas = (avance: number) =>
  Array.from({ length: FICHAS }, (_, i): LugarEnCarro => {
    const d = TRAMO[0] + (i - 1 + avance) * FICHA.cada + 0.45;
    const { x, y, z } = curva.getPointAt(Math.min(1, Math.max(0, d / LARGO_TUBO)));
    const cabe = Math.min(d - TRAMO[0], TRAMO[1] - d) / FICHA.puntas;
    const k = Math.min(1, Math.max(0.0001, cabe));
    return { en: [x, y, z], giro: 0, escala: [k, k, k] };
  });

// ---- Movimiento ----

export type EstadoFrenos = {
  /** Qué tan pisado va el pedal: 0 suelto, 1 hasta el fondo. */
  pisada: number;
  /** Giro del disco en radianes, de 0 a una vuelta. Crece cuando el carro va hacia adelante. */
  giro: number;
  /** Radianes por segundo. */
  velocidad: number;
  /** Segundos que lleva girando el disco; antes de frenarlo hay que verlo girar. */
  girando: number;
  /** Segundos que le quedan de girar cuando ya se soltó el pedal. */
  falta: number;
};
export const ESTADO_FRENOS: EstadoFrenos = {
  pisada: 0,
  giro: 0,
  velocidad: 0,
  girando: 0,
  falta: 0,
};
/** Rapidez del disco y lo que tarda cada cosa, en segundos. */
const RITMO = {
  velocidad: 0.75 * VUELTA,
  acelera: 0.45,
  antes: 1, // girando a la vista, antes de que baje el pedal
  pedal: 0.6,
  frena: 1.2,
  despues: 2, // girando, después de soltar
  para: 0.9, // lo último de lo anterior: se detiene solo
} as const;

export const avanzarFrenos = (estado: EstadoFrenos, activo: boolean, dt: number): EstadoFrenos => {
  if (quietoFrenos(estado, activo)) return estado;
  let { pisada, velocidad, girando, falta } = estado;
  const { velocidad: TOPE, acelera, antes, pedal: baja, frena, despues, para } = RITMO;
  const acelerar = () => Math.min(TOPE, velocidad + (TOPE * dt) / acelera);
  if (activo) {
    if (pisada === 1) velocidad = Math.max(0, velocidad - (TOPE * dt) / frena);
    else if (pisada > 0 || (velocidad === TOPE && girando >= antes))
      pisada = Math.min(1, pisada + dt / baja);
    else velocidad = acelerar();
    falta = pisada > 0 ? despues : para;
  } else if (pisada > 0) pisada = Math.max(0, pisada - dt / baja);
  else {
    falta = Math.max(0, falta - dt);
    velocidad = falta > para ? acelerar() : Math.min(velocidad, TOPE * rampa(0, para, falta));
  }
  girando = velocidad > 0 ? girando + dt : 0;
  return { pisada, giro: (estado.giro + velocidad * dt) % VUELTA, velocidad, girando, falta };
};
export const quietoFrenos = (
  { pisada, velocidad, falta }: EstadoFrenos,
  activo: boolean
): boolean => velocidad === 0 && (activo ? pisada === 1 : pisada === 0 && falta === 0);

/** Dónde va cada cosa según el pedal. Primero el pedal y el líquido, luego el pistón y las balatas. */
export const lugaresFreno = (pisada: number) => {
  const pie = rampa(0, 1, pisada);
  const adentro = CARA + HOLGURA * (1 - rampa(0.15, 0.75, pisada));
  const afuera = CARA + HOLGURA * (1 - rampa(0.5, 1, pisada));
  const grueso = BALATA.pasta + BALATA.placa;
  // El dedo del cáliper siempre va pegado a la espalda de la balata de afuera
  const caliper = afuera + grueso + ROCE - CALIPER.dedos[0];
  const angulo = pie * PEDAL.recorrido;
  const [px, py] = PEDAL.perno;
  const x = px + EMPUJE.x * Math.cos(angulo) - EMPUJE.y * Math.sin(angulo);
  const y = py + EMPUJE.x * Math.sin(angulo) + EMPUJE.y * Math.cos(angulo);
  const inclina = Math.asin((MAESTRO.y - y) / VARILLA.largo);
  return {
    /** Distancia del centro del disco a la cara de cada pasta. */
    balatas: { adentro, afuera },
    /** Distancia del centro del disco a la cara del pistón. */
    piston: adentro + grueso + ROCE,
    caliper,
    angulo,
    varilla: { x, y, inclina },
    /** Cara del émbolo del cilindro maestro. */
    embolo: x + VARILLA.largo * Math.cos(inclina) + EMBOLO,
    fichas: rampa(0.05, 1, pisada),
  };
};

// ---- Lo que se dibuja ----

type Parte = ParteDe<EstadoFrenos>;
type Lugares = ReturnType<typeof lugaresFreno>;
const fija = (
  nombre: string,
  trozos: Parte["trozos"],
  lugares: LugarEnCarro[] = [{ en: [0, 0, 0], giro: 0 }]
): Parte => ({ nombre, trozos, mueve: false, lugares: () => lugares });
const movil = (
  nombre: string,
  trozos: Parte["trozos"],
  lugares: (l: Lugares, estado: EstadoFrenos) => LugarEnCarro[]
): Parte => ({
  nombre,
  trozos,
  mueve: true,
  lugares: (estado) => lugares(lugaresFreno(estado.pisada), estado),
});
/** Lugar de una pieza de la rueda, recorrida `x` hacia afuera del carro. */
const enRueda = (x = 0, giro = 0): LugarEnCarro => ({
  en: [EN[0], EN[1], EN[2] - x],
  giro,
  escala: [1, 1, -1],
});
const girando = (_: Lugares, { giro }: EstadoFrenos) => [enRueda(0, -giro)];

export const PIEZAS_FRENOS = {
  pedal: [
    movil("pedal", pedal, ({ angulo }) => [{ en: PEDAL.perno, giro: angulo }]),
    movil("varilla del pedal", varilla, ({ varilla: { x, y, inclina } }) => [
      { en: [x, y, PEDAL.perno[2]], giro: inclina },
    ]),
    fija("soporte del pedal", soportePedal),
  ],
  liquido: [
    fija("cilindro maestro", maestro),
    movil("émbolo", embolo, (l) => [{ en: [l.embolo, MAESTRO.y, MAESTRO.z], giro: 0 }]),
    movil("líquido del maestro", liquidoMaestro, (l) => [
      {
        en: [l.embolo, MAESTRO.y, MAESTRO.z],
        giro: 0,
        escala: [MAESTRO.barreno.hasta - l.embolo, 1, 1],
      },
    ]),
    fija("tubo", tubo),
    movil("ficha de líquido", ficha, (l) => lugaresFichas(l.fichas)),
    movil("líquido del cáliper", liquidoCaliper, (l) => {
      const fondo = CALIPER.barreno.desde + l.caliper;
      const { en } = enRueda(fondo);
      return [{ en, giro: 0, escala: [1, 1, -(-l.piston - PISTON.largo - fondo)] }];
    }),
  ],
  caliper: [
    movil("cáliper", caliper, (l) => [enRueda(l.caliper)]),
    movil("pistón", piston, (l) => [enRueda(-l.piston)]),
  ],
  balatas: [
    movil("balata", balata, ({ balatas: { adentro, afuera } }) => [
      enRueda(afuera),
      // La de adentro es la misma, volteada para que la pasta mire al disco
      { ...enRueda(-adentro), giro: Math.PI, eje: "x" },
    ]),
  ],
  discos: [movil("disco", disco, girando)],
  resto: [
    movil("maza", maza, girando),
    fija("soporte del cáliper", soporte, [enRueda()]),
    fija("mangueta", mangueta, [{ en: [0, 0, 0], giro: 0, escala: [1, 1, -1] }]),
    fija(
      "frenos de las otras ruedas",
      frenoLigero,
      LUGARES_LLANTAS.filter((l) => l !== LLANTA_ESCONDIDA).map(({ en, espejo }): LugarEnCarro => ({
        en,
        giro: 0,
        escala: [1, 1, espejo],
      }))
    ),
  ],
} as const satisfies Record<string, readonly Parte[]>;
