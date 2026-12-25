/**
 * Comprueba, cuadro por cuadro, que las piezas no se encimen y que el movimiento sea correcto.
 * Usa las mismas formas y los mismos tiempos que el video. Se corre con: pnpm revisar
 */
import { Box3, Matrix4, Vector3, type BufferGeometry } from "three";
import type { Mitad } from "../src/frenos/formas.ts";
import * as formas from "../src/frenos/geometrias.ts";
import {
  BALATA,
  BASE,
  CALIPER,
  DISCO,
  LLANTA,
  lugares,
  MAZA,
  PEDAL,
  PISTON,
  TUERCA,
} from "../src/frenos/medidas.ts";
import {
  DURACION,
  estadoFreno,
  estadoRectificado,
  FPS,
  GROSOR,
  PASTA_GASTADA,
  RECTIFICADO,
  TOMAS,
} from "../src/guion.ts";
import {
  alturaDestapada,
  BASE_PEDAL,
  FILA,
  JUNTOS,
  LUGAR_PEDAL,
  lugarDeTuerca,
} from "../src/lugares.ts";

const CUADROS = DURACION * FPS;
const MARGEN = 1e-5;

/** Caja en coordenadas de la rueda: a lo largo del eje, distancia al eje y ángulo. */
type Tramo = [number, number];
type Caja = { x: Tramo; r: Tramo; t: Tramo };
type Grupo = { nombre: string; cajas: Caja[] };

const VUELTA: Tramo = [-Math.PI, Math.PI];
const tramo = (valores: number[]): Tramo => [Math.min(...valores), Math.max(...valores)];

const cajaDe = (puntos: number[][], gira: boolean): Caja => ({
  x: tramo(puntos.map((p) => p[0])),
  r: tramo(puntos.map((p) => Math.hypot(p[1], p[2]))),
  t: gira ? VUELTA : tramo(puntos.map((p) => Math.atan2(p[1], p[2]))),
});

const vertices = (geometria: BufferGeometry) => {
  const suelta = geometria.index ? geometria.toNonIndexed() : geometria;
  const p = suelta.getAttribute("position");
  return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]);
};

const puntos = (geometria: BufferGeometry) =>
  vertices(geometria).map(([x, y, z]) => new Vector3(x, y, z));

/** Quita cajas repetidas: en lo que gira, casi todas las caras barren el mismo lugar. */
const sinRepetir = (cajas: Caja[]) => [
  ...new Map(
    cajas.map((c) => [[...c.x, ...c.r, ...c.t].map((n) => n.toFixed(6)).join(), c])
  ).values(),
];

/** Una caja por parte: exacta para las piezas en arco. */
const porParte = (nombre: string, partes: BufferGeometry[], gira = false): Grupo => ({
  nombre,
  cajas: partes.map((parte) => {
    const caja = cajaDe(vertices(parte), gira);
    // Lo que gira sobre el eje lo llena hasta el centro
    if (gira && caja.r[0] < 0.3) caja.r[0] = 0;
    return caja;
  }),
});

/** Parte los triángulos grandes que van en diagonal, para que su caja no abarque de más. */
const enChicos = (t: number[][]): number[][][] => {
  const { x, r } = cajaDe(t, true);
  if (Math.min(x[1] - x[0], r[1] - r[0]) < 0.06) return [t];
  const lados = t.map((a, i) => Math.hypot(...a.map((v, k) => v - t[(i + 1) % 3][k])));
  const i = lados.indexOf(Math.max(...lados));
  const [a, b, c] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]];
  const medio = a.map((v, k) => (v + b[k]) / 2);
  return [...enChicos([a, medio, c]), ...enChicos([medio, b, c])];
};

/** Una caja por triángulo: para las piezas que no son arcos sencillos. */
const porTriangulo = (nombre: string, partes: BufferGeometry[], gira = false): Grupo => ({
  nombre,
  cajas: sinRepetir(
    partes.flatMap((parte) => {
      const v = vertices(parte);
      return Array.from({ length: v.length / 3 }, (_, i) =>
        enChicos(v.slice(i * 3, i * 3 + 3)).map((t) => cajaDe(t, gira))
      ).flat();
    })
  ),
});

const voltear = (grupo: Grupo): Grupo => ({
  nombre: grupo.nombre.replace("exterior", "interior"),
  cajas: grupo.cajas.map(({ x, r, t }) => ({ x: [-x[1], -x[0]], r, t: [-t[1], -t[0]] })),
});

const encimado = (a: Tramo, b: Tramo, corrida = 0) =>
  Math.min(a[1] + corrida, b[1]) - Math.max(a[0] + corrida, b[0]);

const fallas = new Set<string>();
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien) fallas.add(mensaje);
};

/** La menor separación a lo largo del eje que se ha visto entre cada par de piezas. */
const menores = new Map<string, { separacion: number; cuadro: number }>();

/** Compara dos piezas en todos los lugares por los que pasan; negativa si se enciman. */
const comparar = (a: Grupo, b: Grupo, corridas: readonly (readonly [number, number])[]) => {
  const pares = a.cajas.flatMap((ca) =>
    b.cajas
      .filter((cb) => encimado(ca.r, cb.r) > MARGEN && encimado(ca.t, cb.t) > MARGEN)
      .map((cb) => [ca.x, cb.x] as const)
  );
  const nombre = `${a.nombre} / ${b.nombre}`;
  const menor = menores.get(nombre) ?? { separacion: Infinity, cuadro: 0 };
  const vistas = new Set<string>();
  for (const [cuadro, corrida] of corridas) {
    if (vistas.has(corrida.toFixed(7))) continue;
    vistas.add(corrida.toFixed(7));
    for (const [xa, xb] of pares) {
      const separacion = -encimado(xa, xb, corrida);
      if (separacion < menor.separacion) Object.assign(menor, { separacion, cuadro });
    }
  }
  menores.set(nombre, menor);
  exigir(menor.separacion > -MARGEN, `${nombre}: se enciman en el cuadro ${menor.cuadro}`);
};

const segundos = Array.from({ length: CUADROS }, (_, f) => f / FPS);
/** Cuadros en los que se ve el freno. */
const cuadros = segundos
  .filter((s) => s <= TOMAS.pastas.sale[1])
  .map((s, f) => {
    const e = estadoFreno(s);
    return { f, ...e, ...lugares(e.interior, e.exterior, e.pasta), interior: e.interior };
  });
type Cuadro = (typeof cuadros)[number];
const corridas = (lista: Cuadro[], mover: (c: Cuadro) => number) =>
  lista.map((c) => [c.f, mover(c)] as const);

// ---- Freno: entero y con corte, con la balata en cada grosor por el que pasa ----

const disco = porParte(
  "disco y maza",
  [
    ...formas.partesDisco({ grosor: DISCO.grosor, surcos: 0 }),
    ...formas.partesCampana(DISCO.grosor),
    ...formas.partesMaza(),
  ],
  true
);
const [columna, apoyo] = formas.partesPoste();
const poste = porParte("poste", [apoyo], true);
// La columna cruza el eje y baja hasta la base: un bloque alrededor del eje y otro hacia abajo
const { x: anchoColumna } = cajaDe(vertices(columna), true);
poste.cajas.push(
  { x: anchoColumna, r: [0, 0.75], t: VUELTA },
  { x: anchoColumna, r: [0.7, 3.6], t: [-Math.PI / 2 - 0.41, -Math.PI / 2 + 0.41] }
);
const nudo = porParte("nudo del soporte", formas.partesNudo());
const brazos = ([-1, 1] as Mitad[]).map((m) => porParte("soporte", formas.partesBrazoSoporte(m)));
const pernos = ([-1, 1] as Mitad[]).map((m) => porParte("pernos", [formas.geometriaPerno(m)]));
const entero = porTriangulo("cáliper", formas.partesCuerpo());
const mitadDeAbajo = porTriangulo("cáliper con corte", formas.partesCuerpo(-1));
const piston = porParte("pistón", [formas.geometriaPiston()]);
const fijos = [poste, nudo, ...brazos];

const balatas = (pasta: number) => {
  const pastaExterior = porParte("pasta exterior", formas.partesPasta(pasta));
  const placaExterior = porParte("placa exterior", formas.partesPlaca(pasta));
  return {
    exteriores: [pastaExterior, placaExterior],
    interiores: [voltear(pastaExterior), voltear(placaExterior)],
  };
};

for (const pasta of new Set(cuadros.map((c) => c.pasta))) {
  const lista = cuadros.filter((c) => c.pasta === pasta);
  const { exteriores, interiores } = balatas(pasta);
  for (const pieza of exteriores) {
    for (const otra of [disco, ...fijos]) {
      comparar(
        pieza,
        otra,
        corridas(lista, (c) => c.pastaExterior)
      );
    }
    for (const cuerpo of [entero, mitadDeAbajo]) {
      comparar(
        cuerpo,
        pieza,
        corridas(lista, (c) => c.cuerpo - c.pastaExterior)
      );
    }
  }
  for (const pieza of interiores) {
    for (const otra of [disco, ...fijos]) {
      comparar(
        pieza,
        otra,
        corridas(lista, (c) => -c.pastaInterior)
      );
    }
    for (const cuerpo of [entero, mitadDeAbajo]) {
      comparar(
        cuerpo,
        pieza,
        corridas(lista, (c) => c.cuerpo + c.pastaInterior)
      );
    }
  }
  comparar(
    piston,
    interiores[1],
    corridas(lista, (c) => c.pastaInterior - c.respaldoInterior)
  );
}
for (const fijo of [...fijos, ...pernos]) comparar(fijo, disco, [[0, 0]]);
for (const otra of [disco, ...fijos]) {
  comparar(
    piston,
    otra,
    corridas(cuadros, (c) => -c.respaldoInterior)
  );
  for (const cuerpo of [entero, mitadDeAbajo]) {
    comparar(
      cuerpo,
      otra,
      corridas(cuadros, (c) => c.cuerpo)
    );
  }
}

// ---- Mitad de arriba del cáliper mientras se levanta ----

const nuevas = balatas(BALATA.pasta);
for (const c of cuadros.filter(({ corte }) => corte > 0 && corte < 1)) {
  const subir = (g: BufferGeometry) => g.translate(0, alturaDestapada(c.corte), 0);
  const tapa = porTriangulo("mitad que se levanta", formas.partesCuerpo(1).map(subir));
  const brazo = porTriangulo("brazo que se levanta", [
    ...formas.partesBrazoSoporte(1).map(subir),
    subir(formas.geometriaPerno(1)),
  ]);
  comparar(tapa, disco, [[c.f, c.cuerpo]]);
  comparar(brazo, disco, [[c.f, 0]]);
  for (const pieza of nuevas.exteriores) {
    comparar(tapa, pieza, [[c.f, c.cuerpo - c.pastaExterior]]);
    comparar(brazo, pieza, [[c.f, -c.pastaExterior]]);
  }
  for (const pieza of nuevas.interiores) {
    comparar(tapa, pieza, [[c.f, c.cuerpo + c.pastaInterior]]);
    comparar(brazo, pieza, [[c.f, c.pastaInterior]]);
  }
}

// ---- Llanta: girando y al salir ----

const conLlanta = cuadros.filter((c) => c.llanta > 0);
const rueda = porTriangulo("llanta", [...formas.partesHule(), ...formas.partesRin()], true);
const sinBirlos: Grupo = {
  nombre: "disco y maza sin birlos",
  cajas: disco.cajas.slice(0, -MAZA.birlos.cantidad),
};
for (const fijo of [...fijos, ...pernos, sinBirlos]) {
  comparar(
    rueda,
    fijo,
    corridas(conLlanta, (c) => c.salida)
  );
}
comparar(
  rueda,
  entero,
  corridas(conLlanta, (c) => c.salida - c.cuerpo)
);
for (const pieza of nuevas.exteriores) {
  comparar(
    rueda,
    pieza,
    corridas(conLlanta, (c) => c.salida - c.pastaExterior)
  );
}
const tuerca = porParte("tuercas", [
  formas.geometriaTuerca().translate(0, 0, MAZA.birlos.distancia),
]);
tuerca.cajas[0].t = VUELTA;
for (let i = 0; i < MAZA.birlos.cantidad; i++) {
  const puestas = conLlanta.filter((c) => c.tuercas[i] < 1);
  comparar(
    tuerca,
    rueda,
    corridas(puestas, (c) => lugarDeTuerca(c.tuercas[i]) - c.salida)
  );
}

// Los birlos y la llanta giran juntos: basta con que quepan en sus agujeros
let alBirlo = Infinity;
for (const [, y, z] of formas.partesRin().flatMap(vertices)) {
  const { cantidad, distancia, radio } = MAZA.birlos;
  for (let i = 0; i < cantidad; i++) {
    const t = (i * 2 * Math.PI) / cantidad;
    const lejos = Math.hypot(y + distancia * Math.sin(t), z - distancia * Math.cos(t));
    alBirlo = Math.min(alBirlo, lejos - radio);
  }
}
console.log(`Entre los birlos y la llanta quedan ${alBirlo.toFixed(4)}`);
exigir(alBirlo > 0.01, "los birlos no caben en los agujeros de la llanta");
exigir(TUERCA.radio * Math.cos(Math.PI / 6) > LLANTA.rin.hoyoBirlo, "la tuerca se va por el hoyo");

const ultimaConLlanta = conLlanta[conLlanta.length - 1];
exigir(ultimaConLlanta.salida > 3, "la llanta desaparece antes de librar los birlos");
for (const c of conLlanta) {
  const { arriba, centro, medida } = c.base;
  const sobreLaBase = LLANTA.centro + c.salida - 1.05 < centro[0] + medida[0] / 2;
  const piso = sobreLaBase ? arriba : arriba - BASE.alto;
  exigir(-LLANTA.radio - piso > 0.05, `la llanta toca la base en el cuadro ${c.f}`);
  exigir(c.conPedal === 0, `la llanta y el pedal salen juntos en el cuadro ${c.f}`);
}

// ---- Contacto, pistón dentro de su barreno y desgaste ----

exigir(PISTON.radio < CALIPER.barreno.radio, "el pistón no cabe en el barreno");
exigir(cuadros[cuadros.length - 1].pasta === PASTA_GASTADA, "la balata no se acaba de gastar");
cuadros.forEach((c, i) => {
  const { f } = c;
  const liquido = -c.respaldoInterior - PISTON.largo - (CALIPER.barreno.desde + c.cuerpo);
  exigir(liquido > 0.02, `el pistón toca el fondo del barreno en el cuadro ${f}`);
  exigir(
    -c.respaldoInterior - PISTON.largo < CALIPER.cilindro.hasta + c.cuerpo - 0.1,
    `el pistón se sale del barreno en el cuadro ${f}`
  );
  if (i === 0) return;
  const antes = cuadros[i - 1];
  exigir(
    c.exterior <= antes.exterior || c.interior === 1,
    `la balata exterior se mueve antes de que llegue la interior (cuadro ${f})`
  );
  if (c.pasta !== antes.pasta) {
    const tocan = c.pastaInterior === c.cara && c.pastaExterior === c.cara;
    exigir(tocan, `la balata se gasta sin tocar el disco en el cuadro ${f}`);
  }
});
const apretado = cuadros.filter((c) => c.interior === 1 && c.exterior === 1);
exigir(
  apretado.every((c) => c.pastaInterior === c.cara && c.pastaExterior === c.cara),
  "las balatas no llegan a tocar el disco"
);

// ---- Giro: nunca al revés, sin tirones y sin que parezca ir hacia atrás ----

const revisarGiro = (nombre: string, giros: number[]) => {
  const pasos = giros.slice(1).map((g, i) => ((g - giros[i]) * 180) / Math.PI);
  const tiron = Math.max(...pasos.slice(1).map((p, i) => Math.abs(p - pasos[i])));
  const mayor = Math.max(...pasos);
  console.log(`Giro de ${nombre}: ${mayor.toFixed(2)}° por cuadro, cambio ${tiron.toFixed(3)}°`);
  exigir(Math.min(...pasos) >= -1e-9, `${nombre} gira al revés`);
  exigir(tiron < 0.12, `${nombre} arranca o para de golpe`);
  const repeticion = 360 / Math.max(DISCO.aletas, LLANTA.tacos);
  exigir(mayor < repeticion / 2, `${nombre} gira tan rápido que parecería ir al revés`);
};
revisarGiro(
  "la llanta y el disco",
  cuadros.map((c) => c.giro)
);

// ---- Rectificado ----

const taller = segundos.filter((s) => s >= TOMAS.rectificado.entra[0] && s <= TOMAS.liso.sale[1]);
const cabezal = formas.partesCabezal();
const estados = taller.map(estadoRectificado);
revisarGiro(
  "el disco que se rectifica",
  estados.map((e) => e.giro)
);
const { antes, despues, surcos } = RECTIFICADO;
const caras = new Map<string, Grupo>();
taller.forEach((s, i) => {
  const { buril, apertura, rectificado } = estados[i];
  const clave = `${rectificado.hasta} ${rectificado.grosor}`;
  if (!caras.has(clave)) {
    const partes = [
      ...formas.partesDisco({ grosor: antes, surcos, rectificado }),
      ...formas.partesCampana(antes),
      ...formas.partesMaza(),
    ];
    caras.set(clave, porTriangulo("disco que se rectifica", partes, true));
  }
  const lados = [1, -1] as const;
  const abrir = (g: BufferGeometry, lado: number) => g.translate(lado * apertura, 0, buril);
  const herramienta = [
    porTriangulo(
      "cabezal",
      cabezal.map((g) => g.clone().translate(0, 0, buril))
    ),
    porTriangulo(
      "mordazas",
      lados.map((lado) => abrir(formas.geometriaMordaza(despues / 2, lado), lado))
    ),
    porTriangulo(
      s < 31.15 ? "buriles al entrar" : "buriles",
      lados.map((lado) => abrir(formas.geometriaBuril(despues / 2, lado), lado))
    ),
  ];
  for (const pieza of herramienta) {
    const f = Math.round(s * FPS);
    comparar(pieza, caras.get(clave) as Grupo, [[f, 0]]);
    comparar(pieza, poste, [[f, 0]]);
  }
});
const { rectificado: final } = estados[estados.length - 1];
exigir(final.hasta >= DISCO.radio, "el disco no queda liso por completo");
exigir(despues === GROSOR.bueno, "el disco cambia de grosor al pasar a la toma que sigue");
estados.forEach(({ rectificado: { hasta, grosor } }, i) => {
  if (i === 0) return;
  const previo = estados[i - 1].rectificado;
  exigir(hasta >= previo.hasta && grosor <= previo.grosor, "al disco le vuelve a crecer metal");
});
exigir(despues > GROSOR.delgado, "el disco rectificado queda demasiado delgado");

// ---- Discos parados uno junto a otro ----

const cuna = new Box3().setFromPoints(puntos(formas.geometriaCuna()));
exigir(cuna.max.y < -DISCO.campana.radio - 0.05, "la cuna toca la campana del disco");
exigir(cuna.min.y < BASE.arriba, "la cuna no llega a la base");
exigir(-DISCO.radio > BASE.arriba, "el disco toca la base");
const revisarFila = (nombre: string, lugaresX: readonly number[], grosores: number[]) =>
  lugaresX.slice(1).forEach((x, i) => {
    const izquierda = lugaresX[i] + Math.max(DISCO.campana.frente, cuna.max.x);
    const derecha = x + Math.min(-grosores[i + 1] / 2, cuna.min.x);
    console.log(`${nombre}: ${(derecha - izquierda).toFixed(3)} entre un disco y otro`);
    exigir(derecha - izquierda > 0.1, `${nombre}: los discos se enciman`);
  });
revisarFila("Disco delgado y normal", JUNTOS, [GROSOR.bueno, GROSOR.delgado]);
revisarFila("Tres discos", FILA, [GROSOR.bueno, GROSOR.bueno, GROSOR.delgado]);

// ---- Pedal: contra su poste, su base y la base del freno ----

const movil = [...formas.partesBrazo(), formas.geometriaZapata(), ...formas.partesRayas()].map(
  puntos
);
const [columnaPedal] = formas.partesPostePedal().map((p) => new Box3().setFromPoints(puntos(p)));
let alPoste = Infinity;
let aLaBase = Infinity;
for (const pedal of new Set(cuadros.map((c) => c.pedal))) {
  const giro = new Matrix4().makeRotationZ(-pedal * PEDAL.recorrido);
  for (const pieza of movil) {
    const caja = new Box3().setFromPoints(pieza.map((p) => p.clone().applyMatrix4(giro)));
    alPoste = Math.min(alPoste, caja.min.x - columnaPedal.max.x);
    aLaBase = Math.min(aLaBase, caja.min.y + PEDAL.altura - BASE.arriba);
  }
}
console.log(`Pedal: ${alPoste.toFixed(3)} al poste y ${aLaBase.toFixed(3)} a la base`);
exigir(alPoste > 0, "el pedal choca con su poste");
exigir(aLaBase > 0, "el pedal choca con su base");
for (const { f, base } of cuadros.filter((c) => c.conPedal > 0)) {
  const orilla = base.centro[0] + base.medida[0] / 2;
  const orillaPedal = BASE_PEDAL.centro[0] - BASE_PEDAL.medida[0] / 2;
  exigir(orillaPedal - orilla > 0.1, `las dos bases se tocan en el cuadro ${f}`);
  exigir(LUGAR_PEDAL[0] + columnaPedal.min.x > MAZA.birlos.hasta, "el pedal toca los birlos");
}

// ---- Resultado ----

console.log("\nMenor separación entre piezas:");
for (const [nombre, { separacion, cuadro }] of menores) {
  if (separacion < Infinity)
    console.log(`  ${nombre}: ${separacion.toFixed(4)} (cuadro ${cuadro})`);
}
if (fallas.size > 0) throw new Error(`Hay ${fallas.size} fallas:\n- ${[...fallas].join("\n- ")}`);
console.log(`\nTodo bien en los ${CUADROS} cuadros.`);
