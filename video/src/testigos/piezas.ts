import {
  CatmullRomCurve3,
  Path,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { contorno, extruir, suavizar, tornear } from "../frenos/formas.ts";
import { bloque, extruirForma, parada } from "../objetos/formas.ts";

// ---- Depósito del anticongelante, con su tapón cerrado ----

export const DEPOSITO = { ancho: 2.1, alto: 1.35, fondo: 1.3, cuello: 0.24 } as const;

export const partesDeposito = () => [
  bloque(DEPOSITO.ancho, DEPOSITO.alto, DEPOSITO.fondo, 0.2).translate(0, DEPOSITO.alto / 2, 0),
  parada([
    [DEPOSITO.alto - 0.05, 0],
    [DEPOSITO.alto - 0.05, 0.5],
    [DEPOSITO.alto + DEPOSITO.cuello, 0.5, 0.03],
    [DEPOSITO.alto + DEPOSITO.cuello, 0],
  ]),
  // Boquilla para la manguera
  tornear([
    [DEPOSITO.ancho / 2 - 0.05, 0],
    [DEPOSITO.ancho / 2 - 0.05, 0.17],
    [DEPOSITO.ancho / 2 + 0.36, 0.17, 0.03],
    [DEPOSITO.ancho / 2 + 0.36, 0],
  ]).translate(0, 0.45, 0),
];

/** Tapón con costillas para agarrarlo. Su Y = 0 se apoya en el cuello. */
export const partesTapon = () => [
  parada([
    [0, 0],
    [0, 0.62, 0.04],
    [0.4, 0.62, 0.08],
    [0.46, 0.46, 0.04],
    [0.46, 0],
  ]),
  ...Array.from({ length: 14 }, (_, i) =>
    bloque(0.1, 0.3, 0.14, 0.035)
      .translate(0.63, 0.2, 0)
      .rotateY((i * 2 * Math.PI) / 14)
  ),
];

// ---- Llave en su chapa: el eje de giro es Z y sale hacia +Z ----

export const partesChapa = () => [
  tornear([
    [0, 0],
    [0, 0.92],
    [0.16, 0.92, 0.06],
    [0.16, 0.66, 0.04],
    [0.08, 0.66],
    [0.08, 0],
  ]).rotateY(-Math.PI / 2),
];

export const geometriaCilindroChapa = () =>
  tornear([
    [0, 0],
    [0, 0.6],
    [0.14, 0.6, 0.04],
    [0.14, 0],
  ]).rotateY(-Math.PI / 2);

/** Llave: su hoja entra en la chapa; la cabeza queda en el plano YZ. */
export const partesLlave = () => {
  const cabeza = new Shape(
    contorno(
      [
        [0.34, -0.2, 0.08],
        [0.62, -0.5, 0.3],
        [1.45, -0.5, 0.42],
        [1.45, 0.5, 0.42],
        [0.62, 0.5, 0.3],
        [0.34, 0.2, 0.08],
      ],
      12
    )
  );
  cabeza.holes = [
    new Path(
      Array.from({ length: 40 }, (_, i) =>
        new Vector2(0.17, 0)
          .rotateAround(new Vector2(), (-i * Math.PI) / 20)
          .add(new Vector2(1.16, 0))
      )
    ),
  ];
  return [
    extruirForma(cabeza, -0.09, 0.09, 0.05).rotateY(-Math.PI / 2),
    bloque(0.1, 0.26, 0.5, 0.03).translate(0, 0, 0.3), // la hoja
  ];
};

/** Flecha curva pintada alrededor de la chapa: de un ángulo a otro, con la punta al final. */
export const geometriaFlecha = (radio: number, de: number, a: number, grueso = 0.12) => {
  const n = 40;
  const sentido = Math.sign(a - de);
  const punto = (r: number, t: number) => new Vector2(r * Math.cos(t), r * Math.sin(t));
  const lado = (r: number) =>
    Array.from({ length: n + 1 }, (_, i) => punto(r, de + ((a - de) * i) / n));
  const punta = a + (sentido * 0.36) / radio;
  return new ShapeGeometry(
    new Shape([
      ...lado(radio + grueso / 2),
      punto(radio + grueso * 1.35, a),
      punto(radio, punta),
      punto(radio - grueso * 1.35, a),
      ...lado(radio - grueso / 2).reverse(),
    ])
  );
};

// ---- Freno de mano: gira sobre Z, con la palanca hacia -X ----

export const PALANCA = { largo: 2.35, eje: 0.42, abajo: 4, arriba: 34 } as const;

export const partesBrazoPalanca = () => {
  const { largo } = PALANCA;
  return [
    suavizar(
      extruir(
        contorno([
          [0.26, -0.2, 0.16],
          [0.26, 0.2, 0.16],
          [-largo * 0.5, 0.13, 0.1],
          [-largo * 0.5, -0.11, 0.1],
        ]),
        -0.13,
        0.13,
        0.04
      )
    ),
  ];
};
export const partesPuno = () => {
  const { largo } = PALANCA;
  return [
    tornear([
      [-largo, 0],
      [-largo, 0.19, 0.1],
      [-largo * 0.72, 0.23, 0.2],
      [-largo * 0.4, 0.19, 0.06],
      [-largo * 0.4, 0],
    ]),
  ];
};
export const geometriaBoton = () =>
  tornear([
    [-PALANCA.largo - 0.13, 0],
    [-PALANCA.largo - 0.13, 0.1, 0.04],
    [-PALANCA.largo + 0.05, 0.1],
    [-PALANCA.largo + 0.05, 0],
  ]);
export const partesSoportePalanca = () => [
  bloque(1.25, 0.16, 0.86, 0.05).translate(0, 0.08, 0),
  ...[-0.24, 0.24].map((z) =>
    suavizar(
      extruir(
        contorno([
          [-0.36, 0.08],
          [0.36, 0.08],
          [0.24, 0.68, 0.2],
          [-0.24, 0.68, 0.2],
        ]),
        z - 0.06,
        z + 0.06,
        0.03
      )
    )
  ),
  bloque(0.12, 0.12, 0.66, 0.05).translate(0, PALANCA.eje, 0),
];

// ---- Depósito del líquido de frenos, cortado al frente para ver el nivel ----

export const VASO = { ancho: 1.5, alto: 1.5, fondo: 1, pared: 0.1 } as const;

/** Charola con espalda y costados; el frente queda abierto. Está parada en Y = 0. */
export const partesVaso = () => {
  const { ancho, alto, fondo, pared } = VASO;
  return [
    bloque(ancho, 0.16, fondo, 0.05).translate(0, 0.08, 0),
    bloque(ancho, alto, pared, 0.045).translate(0, alto / 2, -(fondo - pared) / 2),
    ...[-1, 1].map((l) =>
      bloque(pared, alto, fondo, 0.045).translate((l * (ancho - pared)) / 2, alto / 2, 0)
    ),
    bloque(ancho, pared, fondo, 0.045).translate(0, alto - pared / 2, 0),
    parada([
      [alto - 0.04, 0],
      [alto - 0.04, 0.42],
      [alto + 0.12, 0.42, 0.02],
      [alto + 0.12, 0],
    ]),
  ];
};
export const geometriaTapaVaso = () =>
  parada([
    [VASO.alto + 0.12, 0],
    [VASO.alto + 0.12, 0.52, 0.04],
    [VASO.alto + 0.4, 0.52, 0.06],
    [VASO.alto + 0.4, 0],
  ]);
/** Líquido de una unidad de alto; se estira hasta su nivel. */
export const geometriaLiquido = () =>
  bloque(VASO.ancho - VASO.pared * 2 + 0.02, 1, VASO.fondo - VASO.pared - 0.06, 0.02).translate(
    0,
    0.5,
    0.02
  );

// ---- Escáner, con su cable y su enchufe ----

export const ESCANER = { ancho: 1.75, alto: 2.35, fondo: 0.36 } as const;

const perfilEnchufe = (extra: number) =>
  contorno([
    [-0.46 - extra, 0.19 + extra, 0.07],
    [-0.38 - extra, -0.19 - extra, 0.07],
    [0.38 + extra, -0.19 - extra, 0.07],
    [0.46 + extra, 0.19 + extra, 0.07],
  ]);

/** Enchufe: entra hacia +Y, con el cable del otro lado. Su cara de enfrente está en Y = 0. */
export const partesEnchufe = () => [
  suavizar(extruir(perfilEnchufe(-0.05), -0.36, 0, 0.03)).rotateX(-Math.PI / 2),
  suavizar(extruir(perfilEnchufe(0.05), -0.86, -0.34, 0.05)).rotateX(-Math.PI / 2),
];

/** Conector del carro: una boca que mira hacia abajo. Su orilla está en Y = 0 y el hueco sube. */
export const geometriaConector = () => {
  const forma = new Shape(perfilEnchufe(0.13));
  forma.holes = [new Path(perfilEnchufe(0).reverse())];
  return extruirForma(forma, 0, 0.5, 0.04).rotateX(-Math.PI / 2);
};

/** Cable de un punto a otro: sale derecho del escáner y llega derecho al enchufe, por abajo. */
export const geometriaCable = (
  de: readonly [number, number, number],
  a: readonly [number, number, number]
) => {
  const [p, q] = [new Vector3(...de), new Vector3(...a)];
  const curva = new CatmullRomCurve3(
    [
      p,
      p.clone().add(new Vector3(-0.05, 0.24, 0)),
      p
        .clone()
        .lerp(q, 0.42)
        .add(new Vector3(0, 0.12, 0.2)),
      q.clone().add(new Vector3(0.22, -0.42, 0.08)),
      q.clone().add(new Vector3(0, -0.16, 0)),
      q,
    ],
    false,
    "centripetal"
  );
  return new TubeGeometry(curva, 80, 0.075, 14);
};

// ---- Bobina nueva: la pieza que dice el código ----

export const partesBobina = () => [
  suavizar(
    extruir(
      contorno([
        [-0.42, -0.34, 0.12],
        [0.42, -0.34, 0.12],
        [0.42, 0.34, 0.12],
        [-0.42, 0.34, 0.12],
      ]),
      0,
      0.62,
      0.06
    )
  )
    .rotateX(-Math.PI / 2)
    .translate(0, 1.5, 0),
  bloque(0.5, 0.34, 0.42, 0.06).translate(0.6, 1.86, 0),
  bloque(0.42, 0.14, 0.4, 0.05).translate(-0.56, 1.62, 0),
];
export const partesFunda = () => [
  parada([
    [0, 0],
    [0, 0.17, 0.04],
    [0.28, 0.2, 0.05],
    [0.34, 0.26, 0.05],
    [1.1, 0.26, 0.05],
    [1.2, 0.2, 0.04],
    [1.52, 0.2],
    [1.52, 0],
  ]),
];
