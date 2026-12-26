/**
 * Comprueba la caja de "Cómo funciona tu carro": que nada se atraviese en primera, en segunda ni a
 * medio cambio, que los engranes embonen, que cada flecha gire a su paso y cuánto pesa. Usa las
 * mismas formas y los mismos lugares que dibuja la página. Se corre desde la carpeta del sitio:
 *
 *   node scripts-carro/revisar-caja.ts
 */
import { registerHooks } from "node:module";
import { Matrix4, type BufferGeometry } from "three";
import type { EstadoCaja } from "../src/components/carro/piezas/caja";
import type { ParteDe } from "../src/components/carro/piezas/partes";
import type { Cuerpo, Punto } from "./cruces";

registerHooks({
  resolve: (nombre, contexto, seguir) =>
    seguir(/^\.\.?\/(.*\/)?[^./]+$/.test(nombre) ? `${nombre}.ts` : nombre, contexto),
});
const { cruces, cuerpo, mover, dondeEstan } = await import("./cruces");
const todo = await import("../src/components/carro/piezas/index");
const c = await import("../src/components/carro/piezas/caja");
const { carroceria } = await import("../src/components/carro/piezas/carroceria");

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien && !fallas.includes(mensaje)) fallas.push(mensaje);
};

// ---- Peso y tiempo ----

type Parte = ParteDe<EstadoCaja>;
const PARTES = Object.values(c.PIEZAS_CAJA).flat() as Parte[];
const triangulos = (g: BufferGeometry) => (g.index?.count ?? g.getAttribute("position").count) / 3;
todo.TAREAS.forEach((hacer) => hacer());
const antes = performance.now();
PARTES.forEach(({ trozos }) => trozos());
const tiempo = performance.now() - antes;
let total = 0;
for (const { nombre, trozos } of PARTES) {
  const suyos = trozos().reduce((s, { forma }) => s + triangulos(forma), 0);
  total += suyos;
  console.log(`  ${nombre.padEnd(26)}${String(suyos).padStart(6)}`);
  for (const { forma, pincel } of trozos()) {
    exigir(pincel !== "pasta", `${nombre} lleva rosa`);
    for (const atributo of ["position", "normal"])
      exigir(
        forma.getAttribute(atributo).array.every(Number.isFinite),
        `${nombre} tiene números inválidos en ${atributo}`
      );
  }
}
console.log(`  total ${total} triángulos (límite 60000), ${tiempo.toFixed(0)} ms (límite 150)`);
exigir(total <= 60_000, `pesa ${total} triángulos`);
exigir(tiempo <= 150, `hacer las formas tarda ${tiempo.toFixed(0)} ms`);

// ---- Uniones de verdad: solo aquí se permite que dos piezas se toquen ----

const [MX, MY, MZ] = todo.LUGAR_MOTOR;
const { SECUNDARIA, DIFERENCIAL } = c.EJES_CAJA;
const enEje = ([x, y]: Punto, [ex, ey]: readonly [number, number], r: number) =>
  Math.hypot(x - MX - ex, y - MY - ey) < r;
const UNIONES: { entre: [string, string]; razon: string; donde: (p: Punto) => boolean }[] = [
  {
    entre: ["engrane de primera", "flecha secundaria"],
    razon: "gira suelto sobre la flecha",
    donde: (p) => enEje(p, SECUNDARIA, 0.2),
  },
  {
    entre: ["engrane de segunda", "flecha secundaria"],
    razon: "gira suelto sobre la flecha",
    donde: (p) => enEje(p, SECUNDARIA, 0.2),
  },
  {
    entre: ["collarín", "flecha secundaria"],
    razon: "se desliza sobre la flecha",
    donde: (p) => enEje(p, SECUNDARIA, 0.2),
  },
  {
    entre: ["disco del clutch", "flecha de entrada"],
    razon: "se desliza sobre la flecha",
    donde: (p) => enEje(p, [0, 0], 0.2),
  },
  {
    entre: ["diferencial", "flechas"],
    razon: "las flechas salen del diferencial",
    donde: (p) => enEje(p, DIFERENCIAL, 0.38),
  },
];
const usadas = new Set<(typeof UNIONES)[number]>();
const revisar = (a: Cuerpo, b: Cuerpo, cuando: string) => {
  const union = UNIONES.find(
    ({ entre }) => entre.includes(a.nombre) && entre.includes(b.nombre) && a.nombre !== b.nombre
  );
  const puntos = cruces(a, b);
  if (union && puntos.length) usadas.add(union);
  const malos = union ? puntos.filter((p) => !union.donde(p)) : puntos;
  if (malos.length)
    exigir(false, `${a.nombre} y ${b.nombre} se atraviesan ${cuando}: ${dondeEstan(malos)}`);
};

// ---- El cambio completo, de ida y de regreso ----

const formas = new Map(
  PARTES.map((p) => [
    p,
    cuerpo(
      p.nombre,
      p.trozos().map(({ forma }) => forma)
    ),
  ])
);
const lugar = (parte: Parte, e: EstadoCaja) => {
  const { en, giro } = parte.lugares(e)[0];
  return mover(formas.get(parte)!, new Matrix4().makeRotationZ(giro).setPosition(...en));
};
const MOTOR = [...Object.values(todo.MOTOR), todo.VECINOS.alternador].flat().map((p) => {
  const { en, giro } = p.lugares(0.6)[0];
  return mover(
    cuerpo(
      p.nombre,
      p.trozos().map(({ forma }) => forma)
    ),
    new Matrix4().makeRotationZ(giro).setPosition(en[0] + MX, en[1] + MY, en[2] + MZ)
  );
});
const recorrido: EstadoCaja[] = [];
let e = c.ESTADO_CAJA;
const DT = 1 / 60;
const paso = (activo: boolean) => {
  const nuevo = c.avanzarCaja(e, activo, DT);
  for (const k of ["motor", "entrada", "secundaria"] as const)
    exigir(Math.abs(nuevo[k] - e[k]) < 0.15, `${k} da un brinco`);
  exigir(nuevo.motor <= e.motor && nuevo.secundaria >= e.secundaria, "algo gira al revés");
  e = nuevo;
  recorrido.push(e);
};
const medir = (nombre: string) => {
  const inicio = e;
  for (let i = 0; i < 30; i++) paso(true);
  const motor = inicio.motor - e.motor;
  const llanta = c.giroLlantas(inicio) - c.giroLlantas(e);
  const dichas = (motor / llanta).toFixed(2);
  console.log(`  en ${nombre}: el motor da ${dichas} vueltas por cada una de las llantas`);
  return { motor, llanta };
};
console.log("Movimiento");
for (let t = 0; t < 1.5; t += DT) paso(true);
const primera = medir("primera");
for (let t = 0; t < 5; t += DT) paso(true);
exigir(e.cambio === 1, "no llegó a segunda");
const segunda = medir("segunda");
for (let t = 0; t < 12; t += DT) paso(false);
exigir(c.quietoCaja(e, false), "no se detiene al regresar a primera");
exigir(Math.abs(primera.motor - segunda.motor) < 0.01, "el motor cambia de paso");
exigir(primera.llanta > 0 && segunda.llanta > 1.8 * primera.llanta, "en segunda no va más rápido");

const conCambio = recorrido.filter(({ cambio }) => cambio > 0 && cambio < 1);
const quietos = recorrido.filter(({ cambio }) => cambio === 0 || cambio === 1);
const cada = (lista: EstadoCaja[], cuantos: number) =>
  Array.from({ length: cuantos }, (_, i) => lista[Math.floor((i * lista.length) / cuantos)]);
const muestras = [c.ESTADO_CAJA, ...cada(quietos, 22), ...cada(conCambio, 24)];
for (const estado of muestras) {
  const puestas = PARTES.map((p) => lugar(p, estado));
  const cuando = `con el cambio en ${estado.cambio.toFixed(2)}`;
  puestas.forEach((a, i) => puestas.slice(i + 1).forEach((b) => revisar(a, b, cuando)));
}

// ---- Contra el motor, las llantas y la carrocería ----

const puestas = PARTES.map((p) => lugar(p, c.ESTADO_CAJA));
for (const a of puestas) for (const b of MOTOR) revisar(a, b, "en el carro");
const llantas = todo.LUGARES_LLANTAS.map(({ en, espejo }) =>
  mover(
    cuerpo(
      "llanta",
      [...todo.LLANTA_3D.hule(), ...todo.LLANTA_3D.rin()].map(({ forma }) => forma)
    ),
    new Matrix4().makeScale(1, 1, espejo).setPosition(...en)
  )
);
for (const a of puestas) for (const b of llantas) revisar(a, b, "en el carro");
for (const { nombre, t } of puestas) {
  if (nombre === "flechas") continue; // salen a las llantas por su hueco
  let peor = -Infinity;
  const afuera: Punto[] = [];
  for (let i = 0; i < t.length; i += 3) {
    const p: Punto = [t[i], t[i + 1], t[i + 2]];
    const sale = carroceria(...p);
    peor = Math.max(peor, sale);
    if (sale >= 0) afuera.push(p);
  }
  exigir(
    peor < 0,
    `${nombre} se asoma ${(peor * 100).toFixed(0)} mm por la carrocería: ${afuera.length ? dondeEstan(afuera) : ""}`
  );
}

console.log("Uniones permitidas, y solo en su lugar:");
for (const union of UNIONES)
  console.log(
    `  ${union.entre.join(" / ")}: ${union.razon}${usadas.has(union) ? "" : " (no se tocan)"}`
  );
console.log(
  fallas.length
    ? `\n${fallas.length} problemas\n${fallas.join("\n")}`
    : `\nTodo bien: nada se atraviesa en ${muestras.length} momentos`
);
if (fallas.length) process.exit(1);
