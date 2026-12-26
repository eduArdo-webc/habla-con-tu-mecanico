/**
 * Comprueba el motor de "Cómo funciona tu carro": que nada se atraviese en una vuelta completa del
 * cigüeñal, que las piezas se muevan como deben y cuánto pesa todo. Usa las mismas formas y los
 * mismos lugares que dibuja la página. Se corre desde la carpeta del sitio, sin instalar nada:
 *
 *   node scripts-carro/revisar-motor.ts
 *
 * Los archivos de la página se importan sin ".ts", como pide Next; aquí se le enseña a Node a
 * encontrarlos antes de cargarlos.
 */
import { registerHooks } from "node:module";
import { BoxGeometry, Matrix4, type BufferGeometry } from "three";
import type { Parte } from "../src/components/carro/piezas/index";
import type { NombrePolea } from "../src/components/carro/piezas/vecinos";
import type { Cuerpo, Punto } from "./cruces";

registerHooks({
  resolve: (nombre, contexto, seguir) =>
    seguir(/^\.\.?\/(.*\/)?[^./]+$/.test(nombre) ? `${nombre}.ts` : nombre, contexto),
});
const { cruces, cuerpo, mover, adentro, dondeEstan } = await import("./cruces");
const antes = performance.now();
const todo = await import("../src/components/carro/piezas/index");
const { carroceria } = await import("../src/components/carro/piezas/carroceria");
const mov = await import("../src/components/carro/piezas/movimiento");
const vecinos = await import("../src/components/carro/piezas/vecinos");
const motor = await import("../src/components/carro/piezas/motor");
const { caja } = await import("../src/components/carro/piezas/basicas");

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien && !fallas.includes(mensaje)) fallas.push(mensaje);
};

// ---- Peso y tiempo ----

const tiempos = todo.TAREAS.map((hacer) => {
  const inicio = performance.now();
  hacer();
  return performance.now() - inicio;
});
const tiempo = tiempos.reduce((a, b) => a + b, 0);
const triangulos = (g: BufferGeometry) => (g.index?.count ?? g.getAttribute("position").count) / 3;
const deTrozos = (trozos: { forma: BufferGeometry }[]) =>
  trozos.reduce((s, { forma }) => s + triangulos(forma), 0);
const renglon = (nombre: string, cuantos: number, nota = "") =>
  console.log(`  ${nombre.padEnd(30)}${cuantos.toLocaleString("es-MX").padStart(9)}  ${nota}`);

const PARTES = [...Object.entries(todo.MOTOR), ...Object.entries(todo.VECINOS)] as [
  string,
  readonly Parte[],
][];
const TOTAL = { motor: 0, dibujos: 0 };
console.log("Triángulos dibujados");
for (const [pieza, partes] of PARTES) {
  console.log(` ${pieza}`);
  for (const { nombre, trozos, lugares } of partes) {
    const [una, veces] = [deTrozos(trozos()), lugares(0).length];
    TOTAL.motor += una * veces;
    TOTAL.dibujos += trozos().length * veces;
    renglon(nombre, una * veces, veces > 1 ? `${veces} × ${una.toLocaleString("es-MX")}` : "");
  }
}
const { cuerpo: piel, contorno, ...adornos } = todo.CARROCERIA;
const deAdornos = Object.values(adornos).reduce((s, hacer) => s + triangulos(hacer()), 0);
const deLlanta = deTrozos(todo.LLANTA_3D.hule()) + deTrozos(todo.LLANTA_3D.rin());
console.log(" carro");
renglon("carrocería", triangulos(piel()));
renglon("contorno", triangulos(contorno()));
for (const [nombre, hacer] of Object.entries(adornos)) renglon(nombre, triangulos(hacer()));
renglon("llantas", deLlanta * 4, `4 × ${deLlanta.toLocaleString("es-MX")}`);
const vista = TOTAL.motor + triangulos(piel()) + triangulos(contorno()) + deLlanta * 4;
console.log(" total");
renglon("motor con sus vecinos", TOTAL.motor, `${TOTAL.dibujos} dibujos`);
renglon("vista del motor", vista, "carrocería, contorno, 4 llantas y motor; límite 260,000");
renglon("vista del motor con adornos", vista + deAdornos);
exigir(vista <= 260_000, `la vista del motor pesa ${vista} triángulos`);
console.log(
  `Hacer todas las formas: ${tiempo.toFixed(0)} ms (límite 900); la más tardada, ${Math.max(...tiempos).toFixed(0)} ms`
);
console.log(
  `  cargar los archivos y lo demás: ${(performance.now() - antes - tiempo).toFixed(0)} ms`
);
exigir(tiempo <= 900, `hacer las formas tarda ${tiempo.toFixed(0)} ms`);
for (const [pieza, partes] of PARTES)
  for (const { trozos, nombre } of partes)
    exigir(!trozos().some(({ pincel }) => pincel === "pasta"), `${pieza}: ${nombre} lleva rosa`);
for (const { color } of Object.values(todo.PINTURA))
  exigir(color !== todo.COLOR.acento, "la carrocería lleva rosa");

// ---- Uniones de verdad: solo aquí se permite que dos piezas se toquen ----

type Union = { entre: [string, string]; razon: string; donde: (p: Punto) => boolean };
const cerca = (v: number, de: number, a: number) => v > de - 0.01 && v < a + 0.01;
const enEje = ([x, y]: Punto, [ex, ey]: readonly [number, number], radio: number) =>
  Math.hypot(x - ex, y - ey) < radio + 0.01;
const enPolea = (nombre: NombrePolea) => {
  const { en } = vecinos.POLEAS[nombre];
  const { radio, desde } = vecinos.EJES[nombre];
  return (p: Punto) => enEje(p, en, radio) && cerca(p[2], desde, 2.81);
};
const [FX] = motor.LUGAR_FILTRO;
const UNIONES: Union[] = [
  {
    entre: ["cigüeñal", "bloque"],
    razon: "la flecha del cigüeñal descansa en sus dos apoyos",
    donde: (p) => enEje(p, [0, 0], 0.24) && (cerca(p[2], -2.56, -2.38) || cerca(p[2], -0.01, 0.06)),
  },
  {
    entre: ["polea del cigüeñal", "bloque"],
    razon: "su flecha entra por la cubierta de la banda",
    donde: enPolea("ciguenal"),
  },
  {
    entre: ["polea de la bomba", "bloque"],
    razon: "su flecha entra por la cubierta de la banda",
    donde: enPolea("bomba"),
  },
  {
    entre: ["polea del alternador", "alternador"],
    razon: "es la punta de la flecha del alternador",
    donde: enPolea("alternador"),
  },
  {
    entre: ["marca de la banda", "banda"],
    razon: "va pintada en la banda y avanza con ella",
    donde: () => true,
  },
  {
    entre: ["bujía", "bloque"],
    razon: "va enroscada en su pozo",
    donde: ([x, , z]) =>
      motor.LUGARES_BUJIAS.some(([bx, , bz]) => Math.hypot(x - bx, z - bz) < 0.35),
  },
  {
    entre: ["cárter", "bloque"],
    razon: "su ceja va atornillada abajo del bloque",
    donde: ([, y]) => cerca(y, -0.74, -0.48),
  },
  {
    entre: ["aceite", "cárter"],
    razon: "la rosca del tapón de vaciado entra al aceite",
    donde: ([x, y, z]) => Math.hypot(x - 0.92, y + 1.68, z + 0.85) < 0.27,
  },
  {
    entre: ["filtro de aceite", "bloque"],
    razon: "su empaque se apoya en la base",
    donde: ([x]) => cerca(x, FX, FX),
  },
  {
    entre: ["filtro de aire", "bloque"],
    razon: "el ducto entra al múltiple de admisión",
    donde: ([x, y, z]) => Math.hypot(x + 2.5, y - 3.1) < 0.47 && cerca(z, -2.35, -1.9),
  },
  {
    entre: ["filtro de aire", "caja de velocidades"],
    razon: "la caja del filtro se apoya en la pata de la caja de velocidades",
    donde: ([x, y, z]) => cerca(x, -1.35, -0.75) && cerca(y, 2.45, 2.5) && cerca(z, -4.75, -4.2),
  },
  {
    entre: ["alternador", "bloque"],
    razon: "sus orejas van atornilladas al motor",
    donde: ([x, , z]) => cerca(x, 1.35, 1.65) && cerca(z, 1.3, 2.3),
  },
  {
    entre: ["caja de velocidades", "bloque"],
    razon: "va atornillada a la orilla del motor",
    donde: ([, , z]) => cerca(z, -2.6, -2.55),
  },
  {
    entre: ["caja de velocidades", "cárter"],
    razon: "va atornillada a la orilla del motor",
    donde: ([, , z]) => cerca(z, -2.6, -2.55),
  },
];
const usadas = new Set<Union>();
const contactos = (a: Cuerpo, b: Cuerpo) => {
  const puntos = cruces(a, b);
  if (!puntos.length) return puntos;
  const union = UNIONES.find(({ entre }) => entre.includes(a.nombre) && entre.includes(b.nombre));
  if (!union) return puntos;
  usadas.add(union);
  return puntos.filter((p) => !union.donde(p));
};

// ---- Primero, que el revisor sí detecte lo que está mal ----

const lugar = ({ en, giro }: { en: Punto | readonly [number, number, number]; giro: number }) =>
  new Matrix4().makeRotationZ(giro).setPosition(en[0], en[1], en[2]);
const formas = new Map(
  PARTES.flatMap(([, partes]) => partes).map((parte) => [
    parte,
    cuerpo(
      parte.nombre,
      parte.trozos().map(({ forma }) => forma)
    ),
  ])
);
const enSuLugar = (parte: Parte, angulo: number) =>
  parte.lugares(angulo).map((l) => mover(formas.get(parte)!, lugar(l)));
const una = (nombre: string) => [...formas.keys()].find((p) => p.nombre === nombre)!;

const PASO = 3;
const ANGULOS = Array.from({ length: 360 / PASO }, (_, i) => (i * PASO * Math.PI) / 180);
{
  // La ceja del cárter como estaba en el video: una losa sin hueco
  const losa = cuerpo("losa", [caja([-1.64, 1.64], [-0.74, -0.6], [-2.6, 2.6], 0.03)]);
  const chocan = (nombre: string) =>
    ANGULOS.filter((a) => enSuLugar(una(nombre), a).some((c) => cruces(c, losa).length)).length;
  const [ciguenal, biela] = [chocan("cigüeñal"), chocan("biela")];
  // Una bujía metida de más, que el pistón golpearía arriba
  const larga = mover(
    formas.get(una("bujía"))!,
    new Matrix4().makeTranslation(motor.CORTE.x, 3.35, motor.CORTE.cilindros[0])
  );
  const golpes = ANGULOS.filter((a) =>
    enSuLugar(una("pistón"), a).some((c) => cruces(c, larga).length)
  ).length;
  const dentro = cuerpo("cubo", [new BoxGeometry(2, 2, 2)]);
  console.log(
    `Prueba del revisor: con la losa del video chocan el cigüeñal en ${ciguenal} posiciones y las bielas en ${biela}; con una bujía larga, el pistón en ${golpes}`
  );
  if (
    !ciguenal ||
    !biela ||
    !golpes ||
    !adentro([0.1, 0.2, 0.3], dentro) ||
    adentro([3, 0, 0], dentro)
  )
    throw new Error("El revisor no detectó los choques puestos a propósito");
}

// ---- Nada se atraviesa ----

const anotar = (a: Cuerpo, b: Cuerpo, cuando: string) => {
  const puntos = contactos(a, b);
  if (puntos.length) {
    const cual = `${a.nombre} / ${b.nombre}`;
    if (!fallas.some((f) => f.startsWith(cual)))
      fallas.push(`${cual}: se atraviesan ${cuando} (${dondeEstan(puntos)})`);
  }
};
const lista = [...formas.keys()];
const fijas = lista.filter(({ mueve }) => !mueve).flatMap((p) => enSuLugar(p, 0));
const moviles = lista.filter(({ mueve }) => mueve);
fijas.forEach((a, i) => fijas.slice(i + 1).forEach((b) => anotar(a, b, "siempre")));
for (const angulo of ANGULOS) {
  const cuando = `a ${Math.round((angulo * 180) / Math.PI)}°`;
  const ahora = moviles.flatMap((p) => enSuLugar(p, angulo));
  ahora.forEach((a, i) => {
    for (const b of fijas) anotar(a, b, cuando);
    for (const b of ahora.slice(i + 1)) anotar(a, b, cuando);
  });
}
// Tampoco hay una pieza completa metida dentro de otra. Solo caben dentro de estas tres, que son
// macizas y cerradas
const macizas = [
  cuerpo("bloque", [...motor.partesBloque(), ...motor.partesCulata()]),
  cuerpo("cárter", motor.partesCarter()),
];
for (const angulo of [0, 0.5, 1, 1.5].map((v) => v * Math.PI)) {
  const moviendo = ["pistón", "biela"].flatMap((n) => enSuLugar(una(n), angulo));
  const [ciguenal] = enSuLugar(una("cigüeñal"), angulo);
  for (const a of [...moviendo, ciguenal])
    for (const b of a === ciguenal ? macizas : [...macizas, ciguenal])
      for (let i = 0; i < a.t.length; i += 9 * 37) {
        const p: Punto = [a.t[i], a.t[i + 1], a.t[i + 2]];
        const union = UNIONES.find(({ entre }) => entre.join() === [a.nombre, b.nombre].join());
        exigir(union?.donde(p) || !adentro(p, b), `${a.nombre} quedó dentro de ${b.nombre}`);
      }
}

// ---- El mecanismo ----

const cerquita = (a: number, b: number) => Math.abs(a - b) < 1e-9;
for (const angulo of ANGULOS) {
  const giro = new Matrix4().makeRotationZ(mov.giroCiguenal(angulo));
  mov.mecanismo(angulo).forEach(({ piston, biela }, i) => {
    const largo = Math.hypot(piston.en[0] - biela.en[0], piston.en[1] - biela.en[1]);
    exigir(cerquita(largo, mov.BIELA), "la biela cambia de largo");
    exigir(
      cerquita(piston.en[0], motor.CORTE.x) && piston.giro === 0,
      "un pistón se sale de su eje"
    );
    // La punta de la biela, ya girada, cae en el perno del pistón
    const x = biela.en[0] - mov.BIELA * Math.sin(biela.giro);
    const y = biela.en[1] + mov.BIELA * Math.cos(biela.giro);
    exigir(
      cerquita(x, piston.en[0]) && cerquita(y, piston.en[1]),
      "la biela no llega al perno del pistón"
    );
    // Y su otro extremo va montado en el codo, tal como lo gira el cigüeñal
    const codo = i === 0 ? -mov.CODO : mov.CODO;
    const [m4, m5] = giro.elements.slice(4);
    exigir(
      cerquita(m4 * codo, biela.en[0]) && cerquita(m5 * codo, biela.en[1]),
      "la biela no sigue al codo del cigüeñal"
    );
  });
  exigir(
    cerquita(mov.lugarPolea("ciguenal", angulo).giro, mov.giroCiguenal(angulo)),
    "el cigüeñal no gira igual que su polea"
  );
}
{
  // La banda no resbala: en cada polea avanza lo mismo, y sus marcas van en el mismo sentido
  const d = 1e-4;
  for (const nombre of Object.keys(vecinos.POLEAS) as NombrePolea[]) {
    const { radio } = vecinos.POLEAS[nombre];
    const avance = (mov.lugarPolea(nombre, d).giro - mov.lugarPolea(nombre, 0).giro) * radio;
    exigir(Math.abs(avance + mov.avanceBanda(d)) < 1e-12, `la banda resbala en ${nombre}`);
  }
  let revisadas = 0;
  let peor = 0;
  for (const angulo of ANGULOS) {
    const [previas, a, b, luego] = [-0.02, 0, 0.02, 0.04].map((d) => mov.lugaresMarcas(angulo + d));
    a.forEach(({ en: [x, y] }, i) => {
      for (const { en, radio } of Object.values(vecinos.POLEAS)) {
        // Solo las marcas que van montadas en la polea desde antes y siguen ahí después
        const montada = [previas, a, b, luego].every(
          (m) => Math.hypot(m[i].en[0] - en[0], m[i].en[1] - en[1]) < radio + 0.1 + 1e-9
        );
        if (!montada) continue;
        const [rx, ry] = [x - en[0], y - en[1]];
        const [sx, sy] = [b[i].en[0] - en[0], b[i].en[1] - en[1]];
        const gira = Math.atan2(rx * sy - ry * sx, rx * sx + ry * sy);
        const debe = -(0.02 * vecinos.POLEAS.ciguenal.radio) / radio;
        revisadas++;
        peor = Math.max(peor, Math.abs(gira / debe - 1));
      }
    });
  }
  exigir(revisadas > 0 && peor < 0.01, `las marcas no giran con sus poleas (${peor.toFixed(3)})`);
  console.log(
    `Marcas de la banda: ${revisadas} medidas sobre las poleas; se apartan ${(peor * 100).toFixed(1)} % de su giro`
  );
}

// ---- Holguras: lo más lejos que llega lo que gira ----

const alcance = (c: Cuerpo) => {
  let r = 0;
  for (let i = 0; i < c.t.length; i += 3) r = Math.max(r, Math.hypot(c.t[i], c.t[i + 1]));
  return r;
};
const llega = alcance(formas.get(una("cigüeñal"))!);
const cabeza = mov.CODO + 0.3;
const minimo = (nombre: string) =>
  Math.min(
    ...ANGULOS.flatMap((a) =>
      enSuLugar(una(nombre), a).map((c) =>
        c.t.reduce((m, v, i) => (i % 3 === 1 ? Math.min(m, v) : m), 9)
      )
    )
  );
const mm = (v: number) => `${(v * 100).toFixed(0)} mm`;
console.log(
  `Holguras: el cigüeñal alcanza ${mm(llega)} de su eje y la biela ${mm(cabeza)}; el aceite está a ${mm(-motor.NIVEL_ACEITE)}. Lo más bajo del pistón llega a ${mm(minimo("pistón"))} sobre el eje`
);
exigir(-motor.NIVEL_ACEITE - Math.max(llega, cabeza) > 0.1, "lo que gira casi toca el aceite");

// ---- Dentro del carro ----

const enCarro = new Matrix4().makeTranslation(...todo.LUGAR_MOTOR);
const cascaron = cuerpo("carrocería", [piel()]);
const llantas = todo.LUGARES_LLANTAS.map(({ en, espejo }) =>
  mover(
    cuerpo(
      "llanta",
      [...todo.LLANTA_3D.hule(), ...todo.LLANTA_3D.rin()].map(({ forma }) => forma)
    ),
    new Matrix4().makeScale(1, 1, espejo).setPosition(...en)
  )
);
console.log("Distancia de cada pieza a la carrocería, por dentro");
for (const parte of lista) {
  let peor = -Infinity;
  for (const pieza of enSuLugar(parte, 0).map((c) => mover(c, enCarro))) {
    for (let i = 0; i < pieza.t.length; i += 3)
      peor = Math.max(peor, carroceria(pieza.t[i], pieza.t[i + 1], pieza.t[i + 2]));
    anotar(pieza, cascaron, "en el carro");
    for (const llanta of llantas) anotar(pieza, llanta, "en el carro");
  }
  console.log(`  ${parte.nombre.padEnd(24)}${mm(-peor).padStart(8)}`);
  exigir(peor < 0, `${parte.nombre} se asoma ${mm(peor)} por la carrocería`);
}
for (const llanta of llantas) anotar(llanta, cascaron, "en el carro");
{
  // El contorno va con menos detalle: aun así debe quedar siempre por fuera de la carrocería.
  // Se salta el filo de los huecos de las llantas: ahí la orilla es muy cerrada y no asoma
  const { t } = cuerpo("contorno", [contorno()]);
  let menor = Infinity;
  for (let i = 0; i < t.length; i += 9) {
    const centro = [0, 1, 2].map((e) => (t[i + e] + t[i + 3 + e] + t[i + 6 + e]) / 3);
    const enFilo = todo.LUGARES_LLANTAS.some(
      ({ en }) =>
        Math.hypot(centro[0] - en[0], centro[1] - en[1]) < 4.7 && Math.abs(centro[2]) > 4.4
    );
    if (!enFilo) menor = Math.min(menor, carroceria(centro[0], centro[1], centro[2]));
  }
  console.log(
    `  el contorno queda por fuera (sin contar el filo de los huecos de las llantas), a ${mm(menor)} o más`
  );
  exigir(menor > 0.03, "el contorno se mete en la carrocería");
}

console.log("Uniones permitidas, y solo en su lugar:");
for (const union of UNIONES)
  console.log(
    `  ${union.entre.join(" / ")}: ${union.razon}${usadas.has(union) ? "" : " (no se tocan)"}`
  );
console.log(
  fallas.length
    ? `\n${fallas.length} problemas\n${fallas.join("\n")}`
    : `\nTodo bien: nada se atraviesa en ${ANGULOS.length} posiciones (cada ${PASO}°)`
);
if (fallas.length) process.exit(1);
