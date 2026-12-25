import {
  BoxGeometry,
  CubicBezierCurve,
  CylinderGeometry,
  ExtrudeGeometry,
  Path,
  Shape,
  Vector2,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  barrer,
  caraDelCorte,
  cilindro,
  contorno,
  cortar,
  extruir,
  sector,
  suavizar,
  tornear,
  type Esquina,
  type Mitad,
} from "./formas.ts";
import {
  BALATA,
  BASE,
  BURIL,
  CALIPER,
  DISCO,
  LLANTA,
  MAZA,
  PEDAL,
  PISTON,
  SOPORTE,
  TUERCA,
} from "./medidas.ts";

// Cada función devuelve las partes sueltas de una pieza. Los componentes las unen para
// dibujarlas y scripts/revisar-choques.ts las mide para comprobar que no se encimen.

const vuelta = 2 * Math.PI;

const circulo = (radio: number) =>
  Array.from({ length: 48 }, (_, i) =>
    new Vector2(radio, 0).rotateAround(new Vector2(), (i * vuelta) / 48)
  );

// ---- Disco y maza ----

const ORILLA_DISCO = 0.012;

export type Desgaste = {
  /** Grosor total. Con el desgaste baja por las dos caras; el canal de ventilación no cambia. */
  grosor: number;
  /** Cuántos surcos tiene cada cara: círculos concéntricos, como los que deja una balata gastada. */
  surcos: number;
  /** Franja que el buril ya emparejó, de un radio a otro, y a qué grosor la dejó. */
  rectificado?: { desde: number; hasta: number; grosor: number };
};

const caraDeFriccion = (lado: 1 | -1, { grosor, surcos, rectificado }: Desgaste) => {
  const { radio, radioInterior } = DISCO;
  const canal = (lado * DISCO.hueco) / 2;
  const afuera = (lado * grosor) / 2;
  const hondo = afuera - lado * 0.03;
  const paso = (radio - radioInterior) / (surcos + 1);
  // De la orilla hacia el centro
  const vieja: Esquina[] = [
    [afuera, radio, ORILLA_DISCO],
    ...Array.from({ length: surcos }, (_, i): Esquina[] => {
      const r = radio - paso * (i + 1);
      return [
        [afuera, r + 0.032],
        [hondo, r + 0.014],
        [hondo, r - 0.014],
        [afuera, r - 0.032],
      ];
    }).flat(),
    [afuera, radioInterior, ORILLA_DISCO],
  ];
  const inicio: Esquina[] = [
    [canal, radioInterior],
    [canal, radio],
  ];
  if (!rectificado || rectificado.grosor >= grosor) return tornear([...inicio, ...vieja]);
  const { desde, hasta } = rectificado;
  const nueva = (lado * rectificado.grosor) / 2;
  const porCortar = (): Esquina[] => {
    if (hasta >= radio) return [[nueva, radio, ORILLA_DISCO]];
    const siguiente = vieja.findIndex(([, r]) => r < hasta);
    const [[xa, ra], [xb, rb]] = [vieja[siguiente - 1], vieja[siguiente]];
    return [
      [afuera, radio, Math.min(ORILLA_DISCO, (radio - hasta) / 2)],
      ...vieja.slice(1, siguiente),
      [xa + ((xb - xa) * (ra - hasta)) / (ra - rb), hasta],
      [nueva, hasta],
    ];
  };
  return tornear([
    ...inicio,
    ...porCortar(),
    [nueva, desde],
    [afuera, desde],
    [afuera, radioInterior, Math.min(ORILLA_DISCO, (desde - radioInterior) / 2)],
  ]);
};

export const partesDisco = (desgaste: Desgaste) => {
  const largo = DISCO.radio - DISCO.radioInterior - 0.03;
  return [
    caraDeFriccion(1, desgaste),
    caraDeFriccion(-1, desgaste),
    ...Array.from({ length: DISCO.aletas }, (_, i) =>
      new BoxGeometry(DISCO.hueco + 0.01, 0.075, largo)
        .translate(0, 0, DISCO.radio - 0.004 - largo / 2)
        .rotateX((i * vuelta) / DISCO.aletas)
    ),
  ];
};

/** Campana: sale de la cara de afuera y se apoya en la maza. */
export const partesCampana = (grosor: number) => {
  const { campana, radioInterior } = DISCO;
  const atras = DISCO.hueco / 2 + 0.005;
  const cuello = grosor / 2 - 0.012;
  const centro = MAZA.radio - 0.02;
  return [
    tornear([
      [atras, radioInterior + 0.02],
      [cuello, radioInterior + 0.02],
      [cuello, campana.radio, 0.02],
      [campana.frente, campana.radio, 0.045],
      [campana.frente, centro],
      [campana.fondo, centro],
      [campana.fondo, campana.radioInterior],
      [atras, campana.radioInterior],
    ]),
  ];
};

export const partesMaza = () => {
  const { brida, birlos } = MAZA;
  return [
    cilindro(MAZA.radio, MAZA.desde, MAZA.hasta, 0.03),
    cilindro(brida.radio, brida.desde, brida.hasta, 0.02),
    ...Array.from({ length: birlos.cantidad }, (_, i) =>
      cilindro(birlos.radio, brida.desde, birlos.hasta, 0.02)
        .translate(0, 0, birlos.distancia)
        .rotateX((i * vuelta) / birlos.cantidad)
    ),
  ];
};

// ---- Balata: la cara de la pasta queda en x = 0 y la placa hacia +x ----

const RANURA = 0.018;

export const partesPasta = (pasta: number) => {
  const bisel = Math.min(0.018, pasta / 3);
  const { radioPasta, anguloPasta } = BALATA;
  return [
    sector(radioPasta, [RANURA, anguloPasta], [0, pasta], bisel),
    sector(radioPasta, [-anguloPasta, -RANURA], [0, pasta], bisel),
  ];
};

export const partesPlaca = (pasta: number) => [
  sector(
    BALATA.radioPlaca,
    [-BALATA.anguloPlaca, BALATA.anguloPlaca],
    [pasta, pasta + BALATA.placa],
    0.012
  ),
];

// ---- Cáliper ----

const { cilindro: vaso, barreno, brazo, dedos, puente, oreja, centro } = CALIPER;

/** Perfil en C que abraza la orilla del disco: brazo del lado del carro, puente y dedos. */
const PERFIL: Esquina[] = [
  [brazo.desde, brazo.radio, 0.05],
  [brazo.hasta, brazo.radio, 0.05],
  [brazo.hasta, puente.radioInterior, 0.03],
  [dedos.desde, puente.radioInterior, 0.03],
  [dedos.desde, dedos.radio, 0.05],
  [dedos.hasta, dedos.radio, 0.05],
  [dedos.hasta, puente.radio, 0.05],
  [brazo.desde, puente.radio, 0.05],
];

/** El mismo perfil más el cilindro del pistón, con su barreno abierto: es lo que se ve en el corte. */
const PERFIL_CORTE: Esquina[] = [
  [vaso.desde, centro - vaso.radio, 0.06],
  [vaso.hasta, centro - vaso.radio, 0.06],
  [vaso.hasta, centro - barreno.radio],
  [barreno.desde, centro - barreno.radio],
  [barreno.desde, centro + barreno.radio],
  [vaso.hasta, centro + barreno.radio],
  ...PERFIL.slice(2),
  [brazo.desde, centro + vaso.radio],
  [vaso.desde, centro + vaso.radio, 0.06],
];

/** Cuerpo del cáliper, entero o solo una mitad. */
export const partesCuerpo = (mitad?: Mitad) => {
  const enteras = [
    barrer(PERFIL, CALIPER.angulo, 0.045),
    cilindro(vaso.radio, vaso.desde, vaso.hasta, 0.06).translate(0, 0, centro),
    // Orejas que corren sobre los pernos del soporte
    sector(oreja.radio, [-oreja.angulo, -0.3], [oreja.desde, oreja.hasta], 0.03),
    sector(oreja.radio, [0.3, oreja.angulo], [oreja.desde, oreja.hasta], 0.03),
  ];
  if (!mitad) return enteras;
  const [forma, tubo, orejaAbajo, orejaArriba] = enteras;
  return [cortar(forma, mitad), cortar(tubo, mitad), mitad < 0 ? orejaAbajo : orejaArriba];
};

export const tapaDelCorte = () => caraDelCorte(PERFIL_CORTE);

export const paredDelBarreno = () => {
  const largo = vaso.hasta - barreno.desde;
  return cortar(
    new CylinderGeometry(barreno.radio, barreno.radio, largo, 64, 1, true)
      .rotateZ(-Math.PI / 2)
      .translate(barreno.desde + largo / 2, 0, centro)
  );
};

/** Líquido de 1 unidad de largo; se estira para llenar el hueco detrás del pistón. */
export const partesLiquido = () => {
  const r = barreno.radio - 0.003;
  return [
    cortar(cilindro(r, 0, 1, 0).translate(0, 0, centro)),
    caraDelCorte([
      [0, centro - r],
      [1, centro - r],
      [1, centro + r],
      [0, centro + r],
    ]),
  ];
};

/** Pistón con su cara de empuje en x = 0. */
export const geometriaPiston = () =>
  cilindro(PISTON.radio, -PISTON.largo, 0, 0.02).translate(0, 0, centro);

// ---- Soporte, pernos y poste: la parte fija ----

/** Un brazo del soporte, que abraza la orilla del disco. */
export const partesBrazoSoporte = (mitad: Mitad) => {
  const { angulo, medioAngulo, desde, hasta } = SOPORTE;
  const t = [mitad * angulo - medioAngulo, mitad * angulo + medioAngulo] as const;
  return [
    sector(SOPORTE.puente, t, [desde, hasta], 0.025),
    sector([0.62, 1.7], t, [desde, -0.31], 0.025), // del lado del carro
    sector([1.0, 1.7], t, [0.17, hasta], 0.025), // del lado de la llanta
  ];
};

/** Lo que une los dos brazos del soporte con el poste. */
export const partesNudo = () => [
  sector([0.6, 0.755], [-0.72, 0.72], [-0.5, -0.33], 0.025),
  sector([0.37, 0.74], [-0.45, 0.45], [-0.62, -0.36], 0.03),
];

export const geometriaPerno = (mitad: Mitad) => {
  const { angulo, perno } = SOPORTE;
  return cilindro(perno.radio, perno.desde, perno.hasta, 0.015).translate(
    0,
    perno.distancia * Math.sin(mitad * angulo),
    perno.distancia * Math.cos(angulo)
  );
};

/** Poste de la maqueta: hace las veces de la mangueta del carro. Lo que sobra queda bajo el piso. */
export const partesPoste = () => {
  const [abajo, arriba] = [BASE.abajo - 0.02, 0.36];
  return [
    new RoundedBoxGeometry(0.4, arriba - abajo, 0.6, 5, 0.06).translate(
      -0.86,
      (arriba + abajo) / 2,
      0
    ),
    cilindro(0.42, -1.06, -0.55, 0.05),
  ];
};

// ---- Herramienta para rectificar: la punta del buril queda en radio = 0, sobre +Z ----

const FONDO = 0.74; // la orilla del disco cabe entre las mordazas aunque el buril llegue a la campana

/** Cabezal donde se deslizan las mordazas, con su mango. */
export const partesCabezal = () => [
  new RoundedBoxGeometry(0.62, 0.42, 0.34, 5, 0.06).translate(0, 0, FONDO + 0.22),
  new RoundedBoxGeometry(0.34, 0.24, 1.1, 5, 0.06).translate(0, 0, FONDO + 0.85),
];

/** Una mordaza en L. `medio` es la mitad del grosor al que se deja el disco. */
export const geometriaMordaza = (medio: number, lado: 1 | -1) => {
  const [adentro, afuera] = [medio + 0.13, medio + 0.3];
  const perfil: Esquina[] = [
    [adentro, 0.07, 0.04],
    [afuera, 0.07, 0.04],
    [afuera, FONDO + 0.2, 0.08],
    [0.06, FONDO + 0.2, 0.04],
    [0.06, FONDO, 0.04],
    [adentro, FONDO, 0.05],
  ];
  const lados = perfil.map(([x, z, r]): Esquina => [lado * x, z, r]);
  return suavizar(extruir(contorno(lados), -0.17, 0.17, 0.035).rotateX(Math.PI / 2));
};

/** Buril de una cara. Corta con la orilla que da hacia afuera del disco. */
export const geometriaBuril = (medio: number, lado: 1 | -1) => {
  const perfil: Esquina[] = [
    [medio, 0],
    [medio + 0.055, -BURIL.ancho],
    [medio + 0.1, -0.08],
    [medio + 0.21, -0.08],
    [medio + 0.21, 0.25],
    [medio + 0.11, 0.25],
    [medio + 0.11, 0],
  ];
  const lados = perfil.map(([x, z]): Esquina => [lado * x, z]);
  const { medioAlto } = BURIL;
  return suavizar(extruir(contorno(lados), -medioAlto, medioAlto, 0.001).rotateX(Math.PI / 2));
};

/** Cuna para dejar parado un disco sobre la base. */
export const geometriaCuna = () =>
  new RoundedBoxGeometry(0.62, 0.4, 1.15, 5, 0.06).translate(0, -1.5, 0);

/** Cuna para dejar parada una balata. */
export const geometriaCunaBalata = () =>
  new RoundedBoxGeometry(0.5, 0.42, 0.86, 5, 0.06).translate(0, -0.78, 0);

// ---- Llanta ----

/** Hule: cámara torneada, dos costillas al centro y tacos en los hombros. */
export const partesHule = () => {
  const { centro: c, radio } = LLANTA;
  const media: Esquina[] = [
    [0.84, 2.04, 0.03],
    [1.025, 2.42, 0.25],
    [1.025, 2.96, 0.2],
    [0.93, 3.2, 0.12],
  ];
  const perfil: Esquina[] = [
    ...media.map(([x, r, e]): Esquina => [c + x, r, e]),
    ...media.map(([x, r, e]): Esquina => [c - x, r, e]).reverse(),
  ];
  const costilla = (desde: number, hasta: number) =>
    tornear([
      [c + desde, 3.1],
      [c + desde, radio, 0.03],
      [c + hasta, radio, 0.03],
      [c + hasta, 3.1],
    ]);
  const paso = vuelta / LLANTA.tacos;
  const taco = (lado: 1 | -1) =>
    barrer(
      [
        [c + lado * 0.45, 3.0],
        [c + lado * 0.45, radio, 0.03],
        [c + lado * 0.93, radio, 0.13],
        [c + lado * 1.035, 2.98, 0.03],
        [c + lado * 0.98, 2.9],
      ],
      0.445 * paso,
      0.022
    );
  const tacos = [taco(1), taco(-1)];
  return [
    tornear(perfil),
    costilla(0.07, 0.36),
    costilla(-0.36, -0.07),
    ...Array.from({ length: LLANTA.tacos }, (_, i) =>
      tacos.map((t) => t.clone().rotateX(i * paso))
    ).flat(),
  ];
};

/** Raya blanca del costado que da hacia afuera. */
export const geometriaRaya = () => {
  const x = LLANTA.centro + 1.025;
  return tornear([
    [x - 0.01, 2.66],
    [x + 0.006, 2.66],
    [x + 0.006, 2.74],
    [x - 0.01, 2.74],
  ]);
};

/** Rin: aro, 5 rayos y un plato con agujeros para los birlos y la maza. */
export const partesRin = () => {
  const { centro: c, rin } = LLANTA;
  const aro = tornear([
    [c - 0.94, rin.interior, 0.03],
    [c + 0.94, rin.interior, 0.03],
    [c + 0.94, 2.12, 0.035],
    [c + 0.86, 2.12, 0.035],
    [c + 0.86, 2.03],
    [c - 0.86, 2.03],
    [c - 0.86, 2.12, 0.035],
    [c - 0.94, 2.12, 0.035],
  ]);
  const rayo = suavizar(
    extruir(
      contorno([
        [rin.apoyo + 0.04, 0.7],
        [rin.apoyo + 0.04, 0.78, 0.03],
        [0.7, 0.98, 0.15],
        [0.98, rin.interior + 0.04],
        [1.27, rin.interior + 0.04],
        [0.93, 1.05, 0.5],
        [rin.apoyo + rin.plato, 0.72],
      ]),
      -0.29,
      0.29,
      0.06
    ).rotateX(Math.PI / 2)
  );
  const plato = new Shape(circulo(0.84));
  plato.holes = [
    new Path(circulo(rin.hoyoMaza)),
    ...Array.from({ length: 5 }, (_, i) => {
      const t = (i * vuelta) / 5;
      const { distancia } = MAZA.birlos;
      return new Path(
        circulo(rin.hoyoBirlo).map((p) =>
          p.add(new Vector2(-distancia * Math.cos(t), distancia * Math.sin(t)))
        )
      );
    }),
  ];
  const disco = new ExtrudeGeometry(plato, {
    depth: rin.plato - 0.04,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelOffset: -0.02,
    bevelSegments: 4,
  }).translate(0, 0, rin.apoyo + 0.02);
  return [
    aro,
    suavizar(disco.rotateY(Math.PI / 2)),
    ...Array.from({ length: 5 }, (_, i) => rayo.clone().rotateX(((i + 0.5) * vuelta) / 5)),
  ];
};

/** Tuerca hexagonal con su asiento en x = 0, centrada en su propio eje. */
export const geometriaTuerca = () => {
  const hexagono = Array.from({ length: 6 }, (_, i): Esquina => {
    const t = (i * vuelta) / 6;
    return [TUERCA.radio * Math.cos(t), TUERCA.radio * Math.sin(t), 0.012];
  });
  return suavizar(extruir(contorno(hexagono, 2), 0, TUERCA.alto, 0.025).rotateY(Math.PI / 2));
};

// ---- Pedal: el perno de giro está en el origen ----

const [PUNTA_X, PUNTA_Y] = PEDAL.punta;
const ZAPATA = { grosor: 0.11, alto: 0.46, ancho: 0.58 };

const lamina = (puntos: Vector2[], medioGrueso: number, centroZ = 0) =>
  suavizar(extruir(puntos, centroZ - medioGrueso, centroZ + medioGrueso, 0.02));

/** Brazo curvo que cuelga del perno y llega a la espalda de la zapata. */
export const partesBrazo = () => {
  const curva = new CubicBezierCurve(
    new Vector2(0, 0),
    new Vector2(-0.04, -0.62),
    new Vector2(0.02, -0.86),
    new Vector2(PUNTA_X - 0.03, PUNTA_Y - 0.02)
  );
  const pasos = 32;
  const orilla = (lado: 1 | -1) =>
    Array.from({ length: pasos + 1 }, (_, i) => {
      const { x, y } = curva.getTangent(i / pasos);
      const medioAncho = 0.085 - 0.02 * (i / pasos);
      return curva.getPoint(i / pasos).add(new Vector2(-y, x).multiplyScalar(lado * medioAncho));
    });
  return [lamina([...orilla(1), ...orilla(-1).reverse()], 0.055), lamina(circulo(0.14), 0.085)];
};

const enLaPunta = (geometria: RoundedBoxGeometry) =>
  geometria.rotateZ(PEDAL.inclinacion).translate(PUNTA_X, PUNTA_Y, 0);

export const geometriaZapata = () =>
  enLaPunta(new RoundedBoxGeometry(ZAPATA.grosor, ZAPATA.alto, ZAPATA.ancho, 5, 0.045));

/** Rayas en relieve para que no se resbale el pie. */
export const partesRayas = () =>
  [-0.135, -0.045, 0.045, 0.135].map((y) =>
    enLaPunta(
      new RoundedBoxGeometry(0.04, 0.042, ZAPATA.ancho - 0.13, 4, 0.015).translate(
        ZAPATA.grosor / 2,
        y,
        0
      )
    )
  );

export const geometriaPernoPedal = () => lamina(circulo(0.055), 0.21);

/** Poste del pedal con las dos orejas que cargan el perno. */
export const partesPostePedal = () => {
  const arriba = 0.16;
  const abajo = BASE.arriba - 0.02 - PEDAL.altura;
  const orejaPedal = contorno([
    [-0.45, -0.16],
    [0.15, -0.16, 0.14],
    [0.15, 0.16, 0.14],
    [-0.45, 0.16],
  ]);
  return [
    new RoundedBoxGeometry(0.2, arriba - abajo, 0.5, 5, 0.05).translate(
      -0.46,
      (arriba + abajo) / 2,
      0
    ),
    lamina(orejaPedal, 0.035, 0.14),
    lamina(orejaPedal, 0.035, -0.14),
  ];
};
