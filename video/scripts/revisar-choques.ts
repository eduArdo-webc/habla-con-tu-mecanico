/**
 * Comprueba, cuadro por cuadro, que las piezas no se encimen y que el movimiento sea correcto.
 * Usa las mismas formas y los mismos tiempos que el video. Se corre con: pnpm revisar
 */
import { Box3, Matrix4, Vector3, type BufferGeometry } from "three";
import {
  geometriaPiston,
  geometriaZapata,
  partesBrazo,
  partesCampana,
  partesCuerpo,
  partesDisco,
  partesMaza,
  partesPasta,
  partesPernos,
  partesPlaca,
  partesPostePedal,
  partesPoste,
  partesRayas,
  partesSoporte,
} from "../src/frenos/geometrias.ts";
import { BALATA, BASE, CALIPER, DISCO, lugares, PEDAL, PISTON } from "../src/frenos/medidas.ts";
import { estado, TIEMPO } from "../src/movimiento.ts";

const FPS = 30;
const CUADROS = 150;
const MARGEN = 1e-5;

/** Caja en coordenadas de la rueda: a lo largo del eje, distancia al eje y ángulo. */
type Caja = { x: [number, number]; r: [number, number]; t: [number, number] };
type Grupo = { nombre: string; cajas: Caja[] };

const VUELTA: Caja["t"] = [-Math.PI, Math.PI];

const cajaDe = (puntos: number[][], gira: boolean): Caja => {
  const x = puntos.map((p) => p[0]);
  const r = puntos.map((p) => Math.hypot(p[1], p[2]));
  const t = puntos.map((p) => Math.atan2(p[1], p[2]));
  return {
    x: [Math.min(...x), Math.max(...x)],
    r: [Math.min(...r), Math.max(...r)],
    t: gira ? VUELTA : [Math.min(...t), Math.max(...t)],
  };
};

const vertices = (geometria: BufferGeometry) => {
  const suelta = geometria.index ? geometria.toNonIndexed() : geometria;
  const p = suelta.getAttribute("position");
  return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]);
};

const puntos = (geometria: BufferGeometry) =>
  vertices(geometria).map(([x, y, z]) => new Vector3(x, y, z));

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

/** Una caja por triángulo: para el cuerpo del cáliper, que tiene forma de C. */
const porTriangulo = (nombre: string, partes: BufferGeometry[]): Grupo => ({
  nombre,
  cajas: partes.flatMap((parte) => {
    const v = vertices(parte);
    return Array.from({ length: v.length / 3 }, (_, i) => cajaDe(v.slice(i * 3, i * 3 + 3), false));
  }),
});

const voltear = (grupo: Grupo): Grupo => ({
  nombre: grupo.nombre.replace("exterior", "interior"),
  cajas: grupo.cajas.map(({ x, r, t }) => ({ x: [-x[1], -x[0]], r, t: [-t[1], -t[0]] })),
});

const encimado = (a: [number, number], b: [number, number], corrida = 0) =>
  Math.min(a[1] + corrida, b[1]) - Math.max(a[0] + corrida, b[0]);

/** Separación a lo largo del eje entre dos grupos ya filtrados; negativa si se enciman. */
const separacion = (a: Grupo, b: Grupo) => {
  const pares = a.cajas.flatMap((ca) =>
    b.cajas
      .filter((cb) => encimado(ca.r, cb.r) > MARGEN && encimado(ca.t, cb.t) > MARGEN)
      .map((cb) => [ca.x, cb.x] as const)
  );
  return (corrida: number) =>
    pares.reduce((menor, [xa, xb]) => Math.min(menor, -encimado(xa, xb, corrida)), Infinity);
};

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien) fallas.push(mensaje);
};

for (const corte of [true, false]) {
  const disco = porParte(
    "disco y maza",
    [...partesDisco(DISCO.grosor, 0), ...partesCampana(DISCO.grosor), ...partesMaza()],
    true
  );
  const fijo = porParte("soporte", partesSoporte(corte));
  // El poste cruza el eje: se trata como un bloque completo alrededor de él
  fijo.cajas.push(
    ...partesPoste().map((p) => ({
      ...cajaDe(vertices(p), true),
      r: [0, 0.75] as [number, number],
    }))
  );
  const pernos = porParte("pernos", partesPernos(corte));
  const pastaExt = porParte("pasta exterior", partesPasta(BALATA.pasta));
  const placaExt = porParte("placa exterior", partesPlaca(BALATA.pasta));
  const pastaInt = voltear(pastaExt);
  const placaInt = voltear(placaExt);
  const cuerpo = porTriangulo("cáliper", partesCuerpo(corte));
  // El vaso del cáliper solo puede tocar al pistón, que va dentro del barreno
  const piston = porParte("pistón", [geometriaPiston()]);

  type Pares = { a: Grupo; b: Grupo; mover: (l: ReturnType<typeof lugares>) => number }[];
  const pares: Pares = [
    { a: pastaExt, b: disco, mover: (l) => l.pastaExterior },
    { a: placaExt, b: disco, mover: (l) => l.pastaExterior },
    { a: pastaInt, b: disco, mover: (l) => -l.pastaInterior },
    { a: placaInt, b: disco, mover: (l) => -l.pastaInterior },
    { a: piston, b: disco, mover: (l) => -l.respaldoInterior },
    { a: cuerpo, b: disco, mover: (l) => l.cuerpo },
    { a: fijo, b: disco, mover: () => 0 },
    { a: pernos, b: disco, mover: () => 0 },
    { a: pastaExt, b: fijo, mover: (l) => l.pastaExterior },
    { a: placaExt, b: fijo, mover: (l) => l.pastaExterior },
    { a: pastaInt, b: fijo, mover: (l) => -l.pastaInterior },
    { a: placaInt, b: fijo, mover: (l) => -l.pastaInterior },
    { a: piston, b: fijo, mover: (l) => -l.respaldoInterior },
    { a: cuerpo, b: fijo, mover: (l) => l.cuerpo },
    // Aquí se mueven las dos piezas: se compara la diferencia
    { a: cuerpo, b: placaExt, mover: (l) => l.cuerpo - l.pastaExterior },
    { a: cuerpo, b: pastaExt, mover: (l) => l.cuerpo - l.pastaExterior },
    { a: cuerpo, b: placaInt, mover: (l) => l.cuerpo + l.pastaInterior },
    { a: cuerpo, b: pastaInt, mover: (l) => l.cuerpo + l.pastaInterior },
    { a: piston, b: placaInt, mover: (l) => l.pastaInterior - l.respaldoInterior },
  ];

  console.log(corte ? "\nCáliper con corte" : "\nCáliper entero");
  for (const { a, b, mover } of pares) {
    const medir = separacion(a, b);
    let menor = Infinity;
    let cuadro = 0;
    for (let f = 0; f < CUADROS; f++) {
      const { interior, exterior } = estado(f / FPS);
      const s = medir(mover(lugares(interior, exterior)));
      if (s < menor) [menor, cuadro] = [s, f];
    }
    const texto = menor === Infinity ? "nunca se cruzan" : `${menor.toFixed(4)} (cuadro ${cuadro})`;
    console.log(`  ${a.nombre} / ${b.nombre}: ${texto}`);
    exigir(menor > -MARGEN, `${a.nombre} se encima con ${b.nombre} en el cuadro ${cuadro}`);
  }
}

// ---- Contacto, pistón dentro de su barreno y movimiento ----
const cuadros = Array.from({ length: CUADROS }, (_, f) => estado(f / FPS));
const ultimo = lugares(cuadros[CUADROS - 1].interior, cuadros[CUADROS - 1].exterior);
exigir(ultimo.pastaInterior === ultimo.cara, "la balata interior no llega a tocar el disco");
exigir(ultimo.pastaExterior === ultimo.cara, "la balata exterior no llega a tocar el disco");
exigir(PISTON.radio < CALIPER.barreno.radio, "el pistón no cabe en el barreno");

let vueltaMayor = 0;
cuadros.forEach((e, f) => {
  const l = lugares(e.interior, e.exterior);
  const liquido = -l.respaldoInterior - PISTON.largo - (CALIPER.barreno.desde + l.cuerpo);
  exigir(liquido > 0.02, `el pistón toca el fondo del barreno en el cuadro ${f}`);
  exigir(
    -l.respaldoInterior - PISTON.largo < CALIPER.cilindro.hasta + l.cuerpo - 0.1,
    `el pistón se sale del barreno en el cuadro ${f}`
  );
  exigir(
    e.exterior === 0 || e.interior === 1,
    `la balata exterior se mueve antes de que llegue la interior (cuadro ${f})`
  );
  if (f === 0) return;
  const paso = e.giro - cuadros[f - 1].giro;
  const pasoAnterior = f > 1 ? cuadros[f - 1].giro - cuadros[f - 2].giro : paso;
  vueltaMayor = Math.max(vueltaMayor, paso);
  exigir(paso >= -1e-9, `el disco gira al revés en el cuadro ${f}`);
  exigir(paso <= pasoAnterior + 1e-9, `el disco acelera en el cuadro ${f}`);
  if (f / FPS > TIEMPO.frenado[1] + 1 / FPS) exigir(paso < 1e-9, `el disco no está quieto en ${f}`);
});
const grados = (vueltaMayor * 180) / Math.PI;
const entreAletas = 360 / DISCO.aletas;
console.log(`\nGiro mayor: ${grados.toFixed(2)}° por cuadro; entre aletas hay ${entreAletas}°`);
exigir(grados < entreAletas / 2, "el disco gira tan rápido que parecería ir al revés");

// ---- Pedal: contra su poste y su base ----
const movil = [...partesBrazo(), geometriaZapata(), ...partesRayas()];
const [columna] = partesPostePedal().map((p) => new Box3().setFromPoints(puntos(p)));
let alPoste = Infinity;
let aLaBase = Infinity;
cuadros.forEach(({ pedal }) => {
  const giro = new Matrix4().makeRotationZ(-pedal * PEDAL.recorrido);
  for (const pieza of movil) {
    const caja = new Box3().setFromPoints(puntos(pieza).map((p) => p.applyMatrix4(giro)));
    alPoste = Math.min(alPoste, caja.min.x - columna.max.x);
    aLaBase = Math.min(aLaBase, caja.min.y + PEDAL.altura - BASE.arriba);
  }
});
console.log(`Pedal: ${alPoste.toFixed(3)} al poste y ${aLaBase.toFixed(3)} a la base`);
exigir(alPoste > 0, "el pedal choca con su poste");
exigir(aLaBase > 0, "el pedal choca con su base");

if (fallas.length > 0) throw new Error(`Hay ${fallas.length} fallas:\n- ${fallas.join("\n- ")}`);
console.log(`\nTodo bien en los ${CUADROS} cuadros.`);
