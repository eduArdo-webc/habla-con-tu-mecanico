import { BoxGeometry, CubicBezierCurve, CylinderGeometry, Vector2 } from "three";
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
} from "./formas.ts";
import { BALATA, BASE, CALIPER, DISCO, MAZA, PEDAL, PISTON, SOPORTE } from "./medidas.ts";

// Cada función devuelve las partes sueltas de una pieza. Los componentes las unen para
// dibujarlas y scripts/revisar-choques.ts las mide para comprobar que no se encimen.

const vuelta = 2 * Math.PI;

// ---- Disco y maza ----

const ORILLA_DISCO = 0.012;

/** Una cara de fricción. Los surcos son círculos concéntricos, como los que deja una balata gastada. */
const caraDeFriccion = (canal: number, afuera: number, surcos: number) => {
  const { radio, radioInterior } = DISCO;
  const hondo = afuera - Math.sign(afuera) * 0.02;
  const paso = (radio - radioInterior) / (surcos + 1);
  const marcas = Array.from({ length: surcos }, (_, i): Esquina[] => {
    const r = radio - paso * (i + 1);
    return [
      [afuera, r + 0.022],
      [hondo, r + 0.008],
      [hondo, r - 0.008],
      [afuera, r - 0.022],
    ];
  });
  return tornear([
    [canal, radioInterior],
    [canal, radio],
    [afuera, radio, ORILLA_DISCO],
    ...marcas.flat(),
    [afuera, radioInterior, ORILLA_DISCO],
  ]);
};

export const partesDisco = (grosor: number, surcos: number) => {
  const canal = DISCO.hueco / 2;
  const largo = DISCO.radio - DISCO.radioInterior - 0.03;
  return [
    caraDeFriccion(canal, grosor / 2, surcos),
    caraDeFriccion(-canal, -grosor / 2, surcos),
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

/** Cuerpo del cáliper; con `corte` solo queda la mitad de abajo. */
export const partesCuerpo = (corte: boolean) => {
  const enteras = [
    barrer(PERFIL, CALIPER.angulo, 0.05),
    cilindro(vaso.radio, vaso.desde, vaso.hasta, 0.06).translate(0, 0, centro),
    // Orejas que corren sobre los pernos del soporte
    sector(oreja.radio, [-oreja.angulo, -0.3], [oreja.desde, oreja.hasta], 0.03),
    sector(oreja.radio, [0.3, oreja.angulo], [oreja.desde, oreja.hasta], 0.03),
  ];
  return corte ? enteras.slice(0, 3).map(cortar) : enteras;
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

const lados = (corte: boolean) => (corte ? [-1] : [-1, 1]);

export const partesSoporte = (corte: boolean) => {
  const { angulo, medioAngulo, desde, hasta } = SOPORTE;
  return [
    ...lados(corte).flatMap((lado) => {
      const t = [lado * angulo - medioAngulo, lado * angulo + medioAngulo] as const;
      return [
        sector(SOPORTE.puente, t, [desde, hasta], 0.025),
        sector([0.62, 1.7], t, [desde, -0.31], 0.025), // brazo del lado del carro
        sector([1.0, 1.7], t, [0.17, hasta], 0.025), // brazo del lado de la llanta
      ];
    }),
    sector([0.6, 0.755], [-0.72, 0.72], [-0.5, -0.33], 0.025),
    sector([0.37, 0.74], [-0.45, 0.45], [-0.62, -0.36], 0.03),
  ];
};

export const partesPernos = (corte: boolean) =>
  lados(corte).map((lado) => {
    const { angulo, perno } = SOPORTE;
    return cilindro(perno.radio, perno.desde, perno.hasta, 0.015).translate(
      0,
      perno.distancia * Math.sin(lado * angulo),
      perno.distancia * Math.cos(angulo)
    );
  });

/** Poste de la maqueta: hace las veces de la mangueta del carro. */
export const partesPoste = () => {
  const alto = 2.0;
  return [
    new RoundedBoxGeometry(0.4, alto, 0.6, 5, 0.06).translate(
      -0.86,
      BASE.arriba - 0.02 + alto / 2,
      0
    ),
    cilindro(0.42, -1.06, -0.55, 0.05),
  ];
};

// ---- Pedal: el perno de giro está en el origen ----

const [PUNTA_X, PUNTA_Y] = PEDAL.punta;
const ZAPATA = { grosor: 0.11, alto: 0.46, ancho: 0.58 };

const lamina = (puntos: Vector2[], medioGrueso: number, centroZ = 0) =>
  suavizar(extruir(puntos, centroZ - medioGrueso, centroZ + medioGrueso, 0.02));

const circulo = (radio: number) =>
  Array.from({ length: 48 }, (_, i) =>
    new Vector2(radio, 0).rotateAround(new Vector2(), (i * vuelta) / 48)
  );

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
