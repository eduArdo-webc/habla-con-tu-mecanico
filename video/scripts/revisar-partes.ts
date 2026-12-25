/**
 * Comprueba, a lo largo del video de "partes", que nada se atraviese y que nada brinque.
 * Usa las mismas formas y los mismos tiempos que el video. Se corre con: pnpm revisar:partes
 */
import { Matrix4, Quaternion, Vector3 } from "three";
import { carroceria, geometriaCofre, geometriaSinCofre, BISAGRA } from "../src/carro/carroceria.ts";
import * as c from "../src/carro/chasis.ts";
import { LUGAR_MOTOR, RUEDA } from "../src/carro/medidas.ts";
import * as m from "../src/carro/motor.ts";
import { avance, FPS } from "../src/guion.ts";
import {
  alturaTope,
  DURACION,
  estadoCarro,
  estadoCofre,
  estadoFrenado,
  lugarTope,
  MIDE,
  TITULOS,
  TOPE,
} from "../src/partes/guion.ts";
import * as medidor from "../src/partes/multimetro.ts";
import { cruces, cuerpo, dondeEstan, mover, type Cuerpo } from "./cruces.ts";

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien) fallas.push(mensaje);
};
const cuadros = (desde: number, hasta: number, cada = 1) =>
  Array.from(
    { length: Math.floor(((hasta - desde) * FPS) / cada) + 1 },
    (_, i) => desde + (i * cada) / FPS
  );
const mueve = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);
const { adelante: XA, altura: RY, lado: RZ } = RUEDA;

// ---- Lo que no se mueve ----

const enMotor = mueve(...LUGAR_MOTOR);
const enMotorEn = ([x, y, z]: readonly [number, number, number]) =>
  enMotor.clone().multiply(mueve(x, y, z));
const fijos: Cuerpo[] = [
  cuerpo(
    "motor",
    [
      ...m.partesBloque(),
      ...m.partesCulata(),
      ...m.partesTapaBanda(),
      ...m.partesBaseFiltro(),
      ...m.partesTapa(),
      ...m.partesOrejasTapa(),
      ...m.partesCarter(),
      ...m.partesMultiple(),
      ...m.partesDucto(),
      ...m.partesVarilla(),
      ...m.partesCajaAire(),
      ...m.partesTapaAire(),
    ],
    enMotor
  ),
  cuerpo("tapón de aceite", m.partesTaponAceite(), enMotorEn(m.TAPON_ACEITE)),
  ...m.CILINDROS.map((_, i) =>
    cuerpo("bujías", [...m.partesPorcelana(), ...m.partesMetalBujia()], enMotorEn(m.LUGAR_BUJIA(i)))
  ),
  cuerpo("arranque", [...m.partesArranque(), ...m.partesTapasArranque()], enMotor),
  cuerpo("banda", [m.geometriaBanda()], enMotor),
  cuerpo("radiador", [...c.partesRadiador(), ...c.partesTanques(), ...c.partesAroVentilador()]),
  cuerpo("mangueras", c.partesMangueras()),
  cuerpo("focos", c.partesFocos()),
];
const caja = cuerpo("caja", [...m.partesCaja(), ...m.partesSelector()], enMotor);
const alternador = cuerpo(
  "alternador",
  [...m.partesAlternador(), ...m.partesEmbobinado()],
  enMotor
);
const bateria = cuerpo("batería", [
  ...c.partesBateria(),
  ...c.partesTapaBateria(),
  ...c.partesBornes(),
]);
const cables = cuerpo("cables", [...c.partesCables(), ...c.partesCableArranque()]);

/** Compara la pieza en movimiento contra cada fija; `permitido` son uniones a propósito. */
const revisar = (
  pieza: Cuerpo,
  contra: Cuerpo[],
  s: number,
  permitido: string[] = [],
  contacto?: Vector3
) => {
  for (const otra of contra) {
    if (permitido.includes(otra.nombre)) continue;
    // La punta que mide sí toca su pieza, pero solo en la mera punta
    const puntos = cruces(pieza, otra).filter(
      (p) => !contacto || contacto.distanceTo(new Vector3(...p)) > 0.03
    );
    if (puntos.length)
      exigir(
        false,
        `${pieza.nombre} / ${otra.nombre}: se enciman en ${s.toFixed(2)} s (${dondeEstan(puntos)})`
      );
  }
};

// Las mangueras solo tocan las bocas del motor y del radiador
const mangueras = fijos.find(({ nombre }) => nombre === "mangueras")!;
revisar(mangueras, [...fijos, caja, alternador, bateria, cables], 0, [
  "mangueras",
  "radiador",
  "motor",
]);
revisar(mangueras, [cuerpo("bloque", [...m.partesBloque(), ...m.partesCulata()], enMotor)], 0);

// ---- Suspensión y llantas al pasar el tope ----

const rodando = cuadros(21.7, 26.4).map((s) => ({ s, ...estadoCarro(s) }));
const maximo = rodando.reduce((a, b) => (b.marcha.rebote > a.marcha.rebote ? b : a));
console.log(
  `La llanta sube ${(maximo.marcha.rebote * 100).toFixed(0)} mm sobre la carrocería en ${maximo.s.toFixed(2)} s; la carrocería, ${(maximo.alza * 100).toFixed(0)} mm`
);
for (const { s, marcha, alza } of rodando) {
  // La llanta toca el piso o el tope, sin encimarse
  const centro = RY + marcha.rebote + alza;
  let libre = Infinity;
  for (let v = -RY; v <= RY; v += 0.02)
    libre = Math.min(
      libre,
      centro - Math.sqrt(RY * RY - v * v) - alturaTope(XA + v - lugarTope(s))
    );
  exigir(Math.abs(libre) < 0.004, `llanta / piso: ${libre.toFixed(4)} en ${s.toFixed(2)} s`);
}
let hueco = Infinity;
for (let t = 0; t < 360; t += 2)
  for (const z of [RZ - 0.56, RZ + 0.44, RZ + 1.44]) {
    const [x, y] = [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
    const r = z === RZ + 0.44 ? RY : RY - 0.1;
    hueco = Math.min(hueco, carroceria(XA + r * x, RY + maximo.marcha.rebote + r * y, z));
  }
console.log(
  `Hueco entre la llanta y la salpicadera, en lo más alto: ${(hueco * 100).toFixed(0)} mm`
);
exigir(hueco > 0, "llanta / salpicadera: se enciman al pasar el tope");
exigir(1.9 > TOPE.alto + 0.5, "el tope toca la panza del carro");

const pieza = {
  horquilla: cuerpo("horquilla", c.partesHorquilla()),
  direccion: cuerpo("barra de dirección", c.partesBarraDireccion()),
  resorte: cuerpo("resorte", c.partesResorte()),
  nudo: cuerpo("nudo", c.partesNudo()),
  llanta: cuerpo("llanta", [...c.partesHules(), ...c.partesRines()]),
  freno: cuerpo("freno", [...c.partesCalipers(), ...c.partesDiscos()]),
  larga: cuerpo("flecha larga", [...c.partesFlecha("larga"), ...c.partesFuelles("larga")]),
  corta: cuerpo("flecha corta", [...c.partesFlecha("corta"), ...c.partesFuelles("corta")]),
};
const giraX = (angulo: number, en: readonly [number, number, number]) =>
  mueve(...en).multiply(new Matrix4().makeRotationX(angulo));
const ESPEJO = new Matrix4().makeScale(1, 1, -1);
const suspension = cuerpo("suspensión fija", [...c.partesSuspension(), ...c.partesVastagos()]);
const cerca = [...fijos, caja, alternador, bateria, cables];
for (const { s, marcha } of [rodando[0], rodando[Math.floor(rodando.length / 3)], maximo]) {
  const d = marcha.rebote;
  const lado = {
    horquilla: mover(
      pieza.horquilla,
      giraX(-Math.asin(d / c.HORQUILLA.largo), [0, c.HORQUILLA.y, c.HORQUILLA.z])
    ),
    direccion: mover(
      pieza.direccion,
      giraX(-Math.asin(d / (c.DIRECCION.hasta[2] - c.DIRECCION.en[2])), c.DIRECCION.en)
    ),
    resorte: mover(
      pieza.resorte,
      mueve(c.RESORTE.x, c.RESORTE.arriba, c.RESORTE.z).multiply(
        new Matrix4().makeScale(1, 1 - d / (c.RESORTE.arriba - c.RESORTE.abajo), 1)
      )
    ),
    nudo: mover(pieza.nudo, mueve(0, d, 0)),
    freno: mover(pieza.freno, mueve(XA, RY + d, RZ)),
    llanta: mover(pieza.llanta, mueve(XA, RY + d, RZ)),
  };
  for (const uno of Object.values(lado)) {
    revisar(uno, cerca, s);
    revisar(mover(uno, ESPEJO), cerca, s);
  }
  // La llanta no toca nada de la suspensión, y el resorte solo sus dos apoyos
  revisar(lado.llanta, [lado.nudo, lado.resorte, lado.horquilla, lado.direccion, suspension], s);
  revisar(lado.freno, [lado.resorte, lado.horquilla, lado.direccion], s);
  revisar(lado.horquilla, [lado.direccion, lado.resorte], s);
  // Las flechas se meten en la caja y en la maza: ahí es a propósito
  const larga = mover(
    pieza.larga,
    giraX(-Math.asin(d / c.FLECHAS.larga.largo), [XA, RY, c.FLECHAS.larga.z])
  );
  const corta = mover(
    pieza.corta,
    giraX(Math.asin(d / c.FLECHAS.corta.largo), [XA, RY, c.FLECHAS.corta.z])
  );
  revisar(larga, [...cerca, lado.horquilla, lado.direccion, lado.resorte], s, ["caja"]);
  revisar(corta, cerca, s, ["caja"]);
  const espiras = (c.RESORTE.arriba - c.RESORTE.abajo - d) / 5;
  exigir(espiras > 0.21, `las espiras del resorte se tocan en ${s.toFixed(2)} s`);
}

// ---- Multímetro ----

const bahia = [
  ...fijos,
  alternador,
  bateria,
  cables,
  cuerpo("carrocería", [geometriaSinCofre()]),
  cuerpo(
    "cofre",
    [geometriaCofre()],
    mueve(...BISAGRA).multiply(new Matrix4().makeRotationZ((58 * Math.PI) / 180))
  ),
];
const mango = cuerpo("punta del multímetro", [
  ...medidor.partesMango(),
  ...medidor.partesMetalPunta(),
]);
const Y = new Vector3(0, 1, 0);
for (const s of cuadros(MIDE.llega[0], 53, 3)) {
  const puntas = medidor.puntas(avance(s, MIDE.bateria), avance(s, MIDE.alternador));
  puntas.forEach((punta, i) => {
    const lugar = new Matrix4().compose(
      punta.en,
      new Quaternion().setFromUnitVectors(Y, punta.mango),
      new Vector3().setScalar(medidor.ESCALA_PUNTA)
    );
    revisar(mover(mango, lugar), bahia, s, [], punta.en);
    revisar(
      cuerpo(
        "cable del multímetro",
        medidor.geometriaCable(medidor.caminoCable(i as 0 | 1, punta))
      ),
      bahia,
      s
    );
  });
}

// ---- Nada brinca y nada parece girar al revés ----

const grados = (radianes: number) => (Math.abs(radianes) * 180) / Math.PI;
/** Lo más que cambia cada valor de un cuadro al siguiente. */
const LIMITES: [string, number, (s: number) => number][] = [
  // Cinco brazos en el rin, tres hoyos en las poleas, siete aspas: menos de la mitad del paso
  ["llanta (grados)", 6, (s) => grados(estadoCarro(s).marcha.adelante)],
  ["disco (grados)", 6, (s) => grados(estadoFrenado(Math.max(25, s)).giro)],
  ["polea del alternador (grados)", 40, (s) => grados(estadoCarro(s).marcha.banda / 0.4)],
  ["ventilador (grados)", 20, (s) => grados(estadoCarro(s).marcha.ventilador)],
  ["banda del cofre", 0.15, (s) => estadoCofre(Math.max(29, s)).marcha.banda],
  ["rebote", 0.08, (s) => estadoCarro(s).marcha.rebote],
  ["pintura", 0.05, (s) => estadoCarro(s).pintura],
  ["aguja", 0.08, (s) => estadoCofre(Math.max(29, s)).aguja],
  ["nivel", 0.12, (s) => estadoCofre(Math.max(29, s)).nivel],
  ["cámara del carro (grados)", 0.9, (s) => estadoCarro(Math.min(26.5, s)).vista.azimut],
  ["cámara del cofre (grados)", 0.8, (s) => estadoCofre(Math.max(29, s)).vista.azimut],
];
for (const [nombre, limite, valor] of LIMITES) {
  let [peor, cuando] = [0, 0];
  let antes = valor(0);
  for (const s of cuadros(0, DURACION).slice(1)) {
    const ahora = valor(s);
    if (Math.abs(ahora - antes) > peor) [peor, cuando] = [Math.abs(ahora - antes), s];
    antes = ahora;
  }
  console.log(`${nombre}: cambia ${peor.toFixed(3)} por cuadro (límite ${limite})`);
  exigir(peor <= limite, `${nombre}: brinca en ${cuando.toFixed(2)} s`);
}
TITULOS.forEach(({ renglones, tramo: [desde, hasta] }) =>
  exigir(Math.min(hasta, DURACION) - Math.max(desde, 0) >= 3, `"${renglones[0]}" dura muy poco`)
);

const unicas = [...new Set(fallas)];
console.log(unicas.length ? unicas.slice(0, 60).join("\n") : "Todo bien: nada se encima ni brinca");
if (unicas.length) process.exit(1);
