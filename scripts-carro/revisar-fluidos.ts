/**
 * Comprueba el enfriamiento y el sistema eléctrico de "Cómo funciona tu carro": que nada se
 * atraviese en todo su recorrido, que las fichas sigan su manguera o su cable, que la carga suba y
 * baje como debe y cuánto pesa cada sistema. Se corre desde la carpeta del sitio:
 *
 *   node scripts-carro/revisar-fluidos.ts
 */
import { registerHooks } from "node:module";
import { Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import type { LugarEnCarro, ParteDe } from "../src/components/carro/piezas/partes";
import type { Cuerpo, Punto } from "./cruces";

registerHooks({
  resolve: (nombre, contexto, seguir) =>
    seguir(/^\.\.?\/(.*\/)?[^./]+$/.test(nombre) ? `${nombre}.ts` : nombre, contexto),
});
const { cruces, cuerpo, mover, dondeEstan } = await import("./cruces");
const carro = await import("../src/components/carro/piezas/index");
const { carroceria } = await import("../src/components/carro/piezas/carroceria");
const {
  ESTADO_ENFRIAMIENTO,
  PIEZAS_ENFRIAMIENTO,
  avanzarEnfriamiento,
  quietoEnfriamiento,
  ...agua
} = await import("../src/components/carro/piezas/enfriamiento");
const { ESTADO_ELECTRICO, PIEZAS_ELECTRICO, avanzarElectrico, quietoElectrico, ...luz } =
  await import("../src/components/carro/piezas/electrico");

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien && !fallas.includes(mensaje)) fallas.push(mensaje);
};

// ---- Peso y tiempo ----

const triangulos = (g: BufferGeometry) => (g.index?.count ?? g.getAttribute("position").count) / 3;
/** El alternador se hace con el motor y no cuenta para el eléctrico. */
const DEL_MOTOR = ["alternador", "polea del alternador"];
const pesar = <E>(nombre: string, piezas: Record<string, readonly ParteDe<E>[]>, estado: E) => {
  const partes = Object.values(piezas).flat();
  const propias = partes.filter((p) => !DEL_MOTOR.includes(p.nombre));
  const inicio = performance.now();
  for (const { trozos } of propias) trozos();
  const tiempo = performance.now() - inicio;
  let [total, dibujos] = [0, 0];
  console.log(nombre);
  for (const parte of partes) {
    const una = parte.trozos().reduce((s, { forma }) => s + triangulos(forma), 0);
    const veces = parte.lugares(estado).length;
    const nota = propias.includes(parte) ? "" : "  (ya contado con el motor)";
    if (!nota) [total, dibujos] = [total + una * veces, dibujos + parte.trozos().length * veces];
    console.log(
      `  ${parte.nombre.padEnd(34)}${(una * veces).toLocaleString("es-MX").padStart(8)}  ${veces > 1 ? `${veces} × ${una}` : ""}${nota}`
    );
    exigir(!parte.trozos().some((t) => t.pincel === "pasta"), `${parte.nombre} lleva rosa`);
  }
  console.log(
    `  total: ${total.toLocaleString("es-MX")} triángulos (límite 60,000), ${dibujos} dibujos, ${tiempo.toFixed(0)} ms (límite 150)`
  );
  exigir(total <= 60_000, `${nombre} pesa ${total} triángulos`);
  exigir(tiempo <= 150, `${nombre} tarda ${tiempo.toFixed(0)} ms`);
};
pesar("Enfriamiento", PIEZAS_ENFRIAMIENTO, ESTADO_ENFRIAMIENTO);
pesar("Eléctrico", PIEZAS_ELECTRICO, ESTADO_ELECTRICO);

// ---- Uniones a propósito ----

type Union = { entre: [string, string]; razon: string; donde: (p: Punto) => boolean };
const [MX, MY, MZ] = carro.LUGAR_MOTOR;
const cerca = (v: number, de: number, a: number) => v > de - 0.01 && v < a + 0.01;
const siempre = () => true;
const UNIONES: Union[] = [
  {
    entre: ["mangueras", "bloque"],
    razon: "la base de la salida de agua va atornillada a la culata",
    donde: ([x, y, z]) => cerca(x, 14.4, 14.9) && Math.hypot(y - 7.35, z - 1.485) < 0.4,
  },
  {
    entre: ["mangueras", "radiador"],
    razon: "sus bocas entran a los tanques",
    donde: ([x, y, z]) =>
      cerca(x, 16.65, 16.8) &&
      Math.min(Math.hypot(y - 6.95, z + 4.14), Math.hypot(y - 3.85, z - 4.14)) < 0.25,
  },
  {
    entre: ["mangueras", "bomba de agua"],
    razon: "la boca de la manguera de abajo sale de la carcasa",
    donde: ([x, y, z]) => cerca(y, 4.92, 5.2) && Math.hypot(x - 15.24, z - 2.65) < 0.25,
  },
  {
    entre: ["bomba de agua", "bloque"],
    razon: "va atornillada a la cubierta de la banda y a la entrada de agua",
    donde: ([x, y, z]) =>
      cerca(z - MZ, 2.74, 2.81) ||
      (cerca(x - MX, 1.8, 2.0) && Math.hypot(y - MY - 1.15, z - MZ - 1.75) < 0.4),
  },
  {
    entre: ["bomba de agua", "polea de la bomba"],
    razon: "la flecha de la polea entra a la bomba",
    donde: ([x, y, z]) => Math.hypot(x - MX + 0.4, y - MY - 2.5) < 0.31 && z - MZ < 2.96,
  },
  {
    entre: ["aro del ventilador", "radiador"],
    razon: "sus cuatro patas se atornillan al radiador",
    donde: ([x]) => cerca(x, 16.74, 16.81),
  },
  {
    entre: ["anticongelante en las mangueras", "mangueras"],
    razon: "las fichas caminan por la manguera y sus bocas",
    donde: siempre,
  },
  {
    entre: ["anticongelante en las mangueras", "bomba de agua"],
    razon: "las fichas caminan por el tubo de la bomba",
    donde: siempre,
  },
  {
    entre: ["anticongelante en el radiador", "radiador"],
    razon: "las fichas van montadas en el frente del panel",
    donde: ([x]) => x > 17.05,
  },
  {
    entre: ["batería", "caja de velocidades"],
    razon: "la pata de la charola se apoya en la caja",
    donde: ([x, y, z]) => cerca(x, 13.95, 14.75) && y < 5.5 && cerca(z, -4.25, -3.35),
  },
  {
    entre: ["batería", "nivel de la batería"],
    razon: "la barra va montada en su canal, en la orilla de la tapa",
    donde: ([x]) => x > 15.3,
  },
  {
    entre: ["batería", "cables"],
    razon: "cada cable llega a su borne",
    donde: ([x, y, z]) =>
      y > 7.85 && Math.min(Math.hypot(x - 14.75, z + 3.2), Math.hypot(x - 13.35, z + 3.2)) < 0.3,
  },
  {
    entre: ["cables", "alternador"],
    razon: "el tornillo de corriente sale de su cuerpo",
    donde: ([x, y, z]) => Math.hypot(x - 15.47, z - 2.26) < 0.18 && y > 7.4,
  },
  {
    entre: ["cables", "marcha"],
    razon: "el cable llega a su borne",
    donde: ([x, y, z]) => Math.hypot(x - 15.05, y - 5.25) < 0.12 && cerca(z, -0.3, 0.05),
  },
  {
    entre: ["cables", "caja de velocidades"],
    razon: "la tierra se atornilla a la campana",
    donde: ([x, y, z]) => Math.hypot(x - 13.42, y - 6.3, z + 2.0) < 0.35,
  },
  {
    entre: ["cables", "reflectores de los faros"],
    razon: "el cable entra por atrás del faro",
    donde: ([x, y, z]) => cerca(x, 15.9, 16.12) && Math.hypot(y - 7.4, Math.abs(z) - 6) < 0.2,
  },
  {
    entre: ["reflectores de los faros", "focos"],
    razon: "el foco va montado en su reflector",
    donde: ([y, , z]) => y < 16.5 && Math.abs(z) > 5.6,
  },
  {
    entre: ["marcha", "caja de velocidades"],
    razon: "la nariz entra a la campana, donde mueve al motor",
    donde: ([, , z]) => cerca(z - MZ, -2.73, -2.55),
  },
  ...["energía a los faros", "energía del alternador"].map((energia): Union => ({
    entre: [energia, "cables"],
    razon: "las fichas caminan por el cable",
    donde: siempre,
  })),
  {
    entre: ["energía a los faros", "batería"],
    razon: "las fichas nacen en el borne",
    donde: ([x, , z]) => Math.hypot(x - 14.75, z + 3.2) < 0.45,
  },
  {
    entre: ["energía del alternador", "batería"],
    razon: "las fichas terminan en el borne",
    donde: ([x, , z]) => Math.hypot(x - 14.75, z + 3.2) < 0.45,
  },
  {
    entre: ["energía a los faros", "reflectores de los faros"],
    razon: "las fichas terminan en el faro",
    donde: ([x, , z]) => cerca(x, 15.85, 16.2) && Math.abs(z) > 5.7,
  },
  {
    entre: ["alternador", "bloque"],
    razon: "sus orejas van atornilladas al motor",
    donde: ([x, , z]) => cerca(x - MX, 1.35, 1.65) && cerca(z - MZ, 1.3, 2.3),
  },
  {
    entre: ["polea del alternador", "alternador"],
    razon: "es la punta de su flecha",
    donde: siempre,
  },
];
const usadas = new Set<Union>();
const anotar = (a: Cuerpo, b: Cuerpo, cuando: string) => {
  let puntos = cruces(a, b);
  if (!puntos.length) return 0;
  const union = UNIONES.find(
    ({ entre }) => a.nombre !== b.nombre && entre.includes(a.nombre) && entre.includes(b.nombre)
  );
  if (union) {
    usadas.add(union);
    puntos = puntos.filter((p) => !union.donde(p));
  }
  const cual = `${a.nombre} / ${b.nombre}`;
  if (puntos.length && !fallas.some((f) => f.startsWith(cual)))
    fallas.push(`${cual}: se atraviesan ${cuando} (${dondeEstan(puntos)})`);
  return puntos.length;
};

// ---- Todo en su lugar ----

const formas = new Map<unknown, Cuerpo>();
const formaDe = (parte: { nombre: string; trozos: () => { forma: BufferGeometry }[] }) => {
  let hecha = formas.get(parte);
  if (!hecha) {
    const suyas = parte.trozos().map(({ forma }) => forma);
    formas.set(parte, (hecha = cuerpo(parte.nombre, suyas)));
  }
  return hecha;
};
const DE_FRENTE = new Vector3(1, 0, 0);
/** Lo mismo que hace la escena al poner una pieza en su lugar. */
const matriz = ({ en, giro, eje = "z", hacia, escala = [1, 1, 1] }: LugarEnCarro) => {
  const m = new Matrix4();
  if (hacia)
    m.makeRotationFromQuaternion(
      new Quaternion().setFromUnitVectors(DE_FRENTE, new Vector3(...hacia))
    );
  else if (eje === "x") m.makeRotationX(giro);
  else if (eje === "y") m.makeRotationY(giro);
  else m.makeRotationZ(giro);
  return m.scale(new Vector3(...escala)).setPosition(...en);
};
/** Lo que se ve de una parte; lo escondido no cuenta. */
const poner = <E>(parte: ParteDe<E>, estado: E) =>
  parte
    .lugares(estado)
    .filter(({ escala }) => !escala || Math.min(...escala) > 0.01)
    .map((l) => mover(formaDe(parte), matriz(l)));
const deTodas = <E>(piezas: Record<string, readonly ParteDe<E>[]>, mueve: boolean) =>
  Object.values(piezas)
    .flat()
    .filter((p) => p.mueve === mueve);

const enCarro = new Matrix4().makeTranslation(MX, MY, MZ);
const [motorFijo, motorMovil] = [false, true].map((mueve) =>
  [...Object.values(carro.MOTOR), ...carro.VECINOS.cajaVelocidades]
    .flat()
    .filter((p) => p.mueve === mueve)
    .flatMap((p) =>
      p.lugares(0.6).map(({ en, giro }) =>
        mover(
          formaDe(p),
          new Matrix4()
            .makeRotationZ(giro)
            .setPosition(...en)
            .premultiply(enCarro)
        )
      )
    )
);
const cascaron = cuerpo("carrocería", [carro.CARROCERIA.cuerpo()]);
const llantas = carro.LUGARES_LLANTAS.map(({ en, espejo }) =>
  mover(
    cuerpo(
      "llanta",
      [...carro.LLANTA_3D.hule(), ...carro.LLANTA_3D.rin()].map(({ forma }) => forma)
    ),
    new Matrix4().makeScale(1, 1, espejo).setPosition(...en)
  )
);
const delCarro = [...motorFijo, ...motorMovil, cascaron, ...llantas];
const fijasAgua = deTodas(PIEZAS_ENFRIAMIENTO, false).flatMap((p) => poner(p, ESTADO_ENFRIAMIENTO));
const fijasLuz = deTodas(PIEZAS_ELECTRICO, false).flatMap((p) => poner(p, ESTADO_ELECTRICO));
const fijas = [...fijasAgua, ...fijasLuz];

// Primero, que el revisor sí detecte lo que está mal: el ventilador recorrido hacia el radiador y
// la batería metida en el motor
{
  const de = (nombre: string) => fijas.find((c) => c.nombre === nombre)!;
  const bloque = motorFijo.find((c) => c.nombre === "bloque")!;
  const corrido = mover(de("aro del ventilador"), new Matrix4().makeTranslation(0.6, 0, 0));
  const metida = mover(de("batería"), new Matrix4().makeTranslation(0, 0, 2.5));
  const golpes = [cruces(corrido, de("radiador")).length, cruces(metida, bloque).length];
  console.log(
    `Prueba del revisor: detecta ${golpes.join(" y ")} puntos en dos choques a propósito`
  );
  if (golpes.some((g) => !g)) throw new Error("El revisor no detectó los choques a propósito");
}

fijas.forEach((a, i) => {
  for (const b of fijas.slice(i + 1)) anotar(a, b, "siempre");
  for (const b of delCarro) anotar(a, b, "siempre");
});

// Ventilador: con 7 aspas iguales basta una séptima parte de vuelta, pero se revisa completa
const aspas = PIEZAS_ENFRIAMIENTO.ventilador[1];
const VUELTA = 72;
for (let i = 0; i < VUELTA; i++) {
  const giroVentilador = (i * 2 * Math.PI) / VUELTA;
  for (const a of poner(aspas, { ...ESTADO_ENFRIAMIENTO, giroVentilador }))
    for (const b of [...fijas, ...delCarro]) anotar(a, b, `con el ventilador a ${i * 5}°`);
}

/** Compara todas las parejas de lo que se mueve entre sí y contra lo fijo. */
const revisar = (moviles: Cuerpo[], cuando: string) =>
  moviles.forEach((a, i) => {
    for (const b of [...fijas, ...delCarro]) anotar(a, b, cuando);
    for (const b of moviles.slice(i + 1)) anotar(a, b, cuando);
  });
// Las fichas se repiten cada separación: con recorrer una (menos de 2 unidades) se ven todos sus
// lugares. Se ponen a la vez las del agua y las de la energía, por si un día se ven juntas
const PASOS = 20;
const anticongelante = PIEZAS_ENFRIAMIENTO.anticongelante;
const energia = PIEZAS_ELECTRICO.resto.filter(({ nombre }) => nombre.startsWith("energía"));
const [barra, poleaAlternador] = [PIEZAS_ELECTRICO.bateria[1], PIEZAS_ELECTRICO.alternador[1]];
for (let i = 0; i < PASOS; i++) {
  const avance = (i * 1.8) / PASOS;
  const deLuz = {
    ...ESTADO_ELECTRICO,
    avance,
    aLosFaros: 1,
    delAlternador: 1,
    carga: 1 - i / (PASOS - 1),
    giroMotor: 0.6 + (i * 2 * Math.PI) / PASOS,
  };
  revisar(
    [
      ...anticongelante.flatMap((p) => poner(p, { ...ESTADO_ENFRIAMIENTO, avance })),
      ...[...energia, barra, poleaAlternador].flatMap((p) => poner(p, deLuz)),
    ],
    `con las fichas en ${avance.toFixed(2)}`
  );
}

// ---- Dentro de la carrocería ----

const mm = (v: number) => `${(v * 100).toFixed(0)} mm`;
console.log("Distancia a la carrocería, por dentro");
const quietas = { ...ESTADO_ELECTRICO, aLosFaros: 1, delAlternador: 1 };
for (const [nombre, cuerpos] of Object.entries(
  Object.groupBy(
    [
      ...fijas,
      ...anticongelante.flatMap((p) => poner(p, ESTADO_ENFRIAMIENTO)),
      ...energia.flatMap((p) => poner(p, quietas)),
    ],
    (c) => c.nombre
  )
)) {
  let peor = -Infinity;
  for (const { t } of cuerpos!)
    for (let i = 0; i < t.length; i += 3)
      peor = Math.max(peor, carroceria(t[i], t[i + 1], t[i + 2]));
  console.log(`  ${nombre.padEnd(34)}${mm(-peor).padStart(8)}`);
  exigir(peor < 0, `${nombre} se asoma ${mm(peor)} por la carrocería`);
}

// ---- Las fichas siguen su manguera ----

{
  const seguir = (nombre: string, puntos: readonly (readonly [number, number, number])[]) => {
    const camino = agua.caminoPor(puntos);
    const muestras = Array.from({ length: 1001 }, (_, i) => camino.en((camino.largo * i) / 1000));
    let [lejos, chueca, salto] = [0, 0, 0];
    let antes = new Map<number, Vector3>();
    for (let va = 0; va < 1.7; va += 0.02) {
      const ahora = new Map<number, Vector3>();
      agua.lugaresFichas(camino, 1.7, va, 1).forEach((l, i) => {
        if (l.escala![0] < 0.3) return; // apenas asoma
        const en = new Vector3(...l.en);
        const m = muestras.reduce((a, b) =>
          a.punto.distanceToSquared(en) < b.punto.distanceToSquared(en) ? a : b
        );
        const eje = DE_FRENTE.clone().transformDirection(matriz(l));
        lejos = Math.max(lejos, m.punto.distanceTo(en));
        chueca = Math.max(chueca, eje.angleTo(m.hacia));
        const previo = antes.get(i);
        if (previo) salto = Math.max(salto, previo.angleTo(eje));
        ahora.set(i, eje);
      });
      antes = ahora;
    }
    const grados = (v: number) => `${((v * 180) / Math.PI).toFixed(0)}°`;
    console.log(
      `  ${nombre.padEnd(34)}largo ${camino.largo.toFixed(1)}, se aparta ${mm(lejos)}, chueca hasta ${grados(chueca)}, brinco de ${grados(salto)}`
    );
    exigir(lejos < 0.02, `las fichas se salen de ${nombre}`);
    exigir(chueca < 0.05, `las fichas van chuecas en ${nombre} (${grados(chueca)})`);
    exigir(salto < 0.15, `las fichas brincan en ${nombre} (${grados(salto)})`);
  };
  console.log("Fichas sobre su camino");
  seguir("manguera de abajo", agua.MANGUERA_ABAJO);
  seguir("manguera de arriba", agua.MANGUERA_ARRIBA);
  seguir("cable del alternador", luz.CABLE_ALTERNADOR);
  luz.CABLES_FAROS.forEach((c, i) => seguir(`cable del faro ${i + 1}`, c));
}

// ---- Movimiento ----

{
  const cuadros = (cual: "parejo" | "variable", i: number) =>
    cual === "parejo" ? 1 / 60 : [0.004, 0.05, 0.016, 0.033, 0.0001, 0.05][i % 6];
  const cerca = (v: number, meta: number, sobra: number) => Math.abs(v - meta) <= sobra;
  for (const cual of ["parejo", "variable"] as const) {
    /** Avanza hasta que se queda quieto y dice cuánto tardó. */
    const correr = <E>(
      e: E,
      activo: boolean,
      avanzar: (e: E, activo: boolean, dt: number) => E,
      quieto: (e: E, activo: boolean) => boolean,
      tope: number,
      ver: (e: E, s: number, antes: E) => void = () => {}
    ) => {
      let s = 0;
      for (let i = 0; !quieto(e, activo) && s < tope; i++) {
        const dt = cuadros(cual, i);
        const copia = JSON.stringify(e);
        const luego = avanzar(e, activo, dt);
        exigir(JSON.stringify(e) === copia, "avanzar cambia el estado que recibe");
        exigir(
          Object.values(luego as object).every((v) => Number.isFinite(v)),
          "el estado se rompe"
        );
        s += dt;
        ver(luego, s, e);
        e = luego;
      }
      return { e, s };
    };
    const electrico = (
      e: typeof ESTADO_ELECTRICO,
      apagado: boolean,
      ver?: (e: typeof ESTADO_ELECTRICO, s: number, antes: typeof ESTADO_ELECTRICO) => void,
      tope = 30
    ) => correr(e, apagado, avanzarElectrico, quietoElectrico, tope, ver);
    const foco = (PIEZAS_ELECTRICO.resto as readonly ParteDe<typeof ESTADO_ELECTRICO>[]).find(
      (p) => p.brillo
    )!.brillo!;

    exigir(quietoElectrico(ESTADO_ELECTRICO, false), "el eléctrico no empieza quieto");
    exigir(foco(ESTADO_ELECTRICO) === 1, "los faros no empiezan prendidos");
    let vacia = 0;
    const baja = electrico(ESTADO_ELECTRICO, true, (e, s, antes) => {
      if (!vacia && e.carga === 0) vacia = s;
      exigir(e.carga <= antes.carga, "la carga sube con el alternador apagado");
      exigir(e.delAlternador === 0, "sale energía del alternador apagado");
      exigir(foco(e) <= foco(antes), "los faros suben al vaciarse la batería");
      exigir(foco(e) === 1 || e.carga < 0.6, "los faros se apagan antes de tiempo");
      exigir(e.giroMotor >= antes.giroMotor, "el motor gira al revés");
    });
    exigir(cerca(vacia, 9, 0.3), `la batería se vacía en ${vacia.toFixed(1)} s`);
    exigir(baja.e.carga === 0 && foco(baja.e) === 0, "no se apaga todo con la batería vacía");
    exigir(cerca(baja.s - vacia, 0.6, 0.15), "no se detiene suave al vaciarse");
    exigir(
      avanzarElectrico(baja.e, true, 0.05).giroMotor === baja.e.giroMotor,
      "el motor sigue girando con la batería vacía"
    );
    let llena = 0;
    const sube = electrico(baja.e, false, (e, s, antes) => {
      if (!llena && e.carga === 1) llena = s;
      exigir(e.carga >= antes.carga, "la carga baja con el alternador prendido");
    });
    exigir(cerca(llena, 4, 0.3), `la batería se llena en ${llena.toFixed(1)} s`);
    exigir(sube.e.carga === 1 && foco(sube.e) === 1, "no queda como al principio");
    // Arrepentirse a la mitad, muchas veces
    let e = ESTADO_ELECTRICO;
    for (let i = 0; i < 3000; i++) {
      const antes = e.rapidez;
      e = avanzarElectrico(e, Math.floor(i / 37) % 3 > 0, cuadros(cual, i));
      exigir(e.carga >= 0 && e.carga <= 1, "la carga se sale de 0 a 1");
      exigir(Math.abs(e.rapidez - antes) < 0.09, "el motor da un jalón");
    }
    // En reposo no se ven fichas de energía
    for (const estado of [ESTADO_ELECTRICO, baja.e, sube.e])
      for (const p of energia)
        exigir(!poner(p, estado).length, `${p.nombre} se queda a la vista en reposo`);

    exigir(quietoEnfriamiento(ESTADO_ENFRIAMIENTO, false), "el enfriamiento no empieza quieto");
    exigir(!quietoEnfriamiento(ESTADO_ENFRIAMIENTO, true), "el enfriamiento no arranca");
    let arranca = 0;
    const anda = correr(
      ESTADO_ENFRIAMIENTO,
      true,
      avanzarEnfriamiento,
      quietoEnfriamiento,
      5,
      (x, s) => {
        if (!arranca && x.rapidez === 1) arranca = s;
      }
    );
    const para = correr(anda.e, false, avanzarEnfriamiento, quietoEnfriamiento, 5);
    exigir(cerca(arranca, 0.6, 0.06) && cerca(para.s, 0.6, 0.06), "no arranca o para en 0.6 s");
    const vueltas = (anda.e.giroMotor - ESTADO_ENFRIAMIENTO.giroMotor) / (2 * Math.PI);
    exigir(cerca(vueltas, 0.7 * (anda.s - 0.3), 0.03), "el motor no va a 0.7 vueltas por segundo");
    exigir(
      anticongelante.every((p) => poner(p, para.e).length > 2),
      "el anticongelante no se ve detenido"
    );
    console.log(
      `Con dt ${cual}: se vacía en ${vacia.toFixed(2)} s y queda quieto en ${baja.s.toFixed(2)} s; se llena en ${llena.toFixed(2)} s; el enfriamiento arranca en ${arranca.toFixed(2)} s y para en ${para.s.toFixed(2)} s`
    );
  }
  // Siempre la misma cantidad de lugares, y en el sentido correcto
  for (const p of Object.values(PIEZAS_ENFRIAMIENTO).flat() as ParteDe<
    typeof ESTADO_ENFRIAMIENTO
  >[])
    for (let avance = 0; avance < 60; avance += 0.37)
      exigir(
        p.lugares({ ...ESTADO_ENFRIAMIENTO, avance }).length ===
          p.lugares(ESTADO_ENFRIAMIENTO).length &&
          !p.lugares({ ...ESTADO_ENFRIAMIENTO, avance }).includes(undefined as never),
        `${p.nombre} cambia de cantidad de lugares`
      );
  for (const p of Object.values(PIEZAS_ELECTRICO).flat() as ParteDe<typeof ESTADO_ELECTRICO>[])
    for (let avance = 0; avance < 60; avance += 0.37)
      exigir(
        p.lugares({ ...ESTADO_ELECTRICO, avance }).length === p.lugares(ESTADO_ELECTRICO).length &&
          !p.lugares({ ...ESTADO_ELECTRICO, avance }).includes(undefined as never),
        `${p.nombre} cambia de cantidad de lugares`
      );
  const [frio, caliente] = [agua.MANGUERA_ABAJO, agua.MANGUERA_ARRIBA];
  exigir(frio[0][0] > frio.at(-1)![0] && frio[0][1] < 5, "el agua fría no sale del radiador");
  exigir(caliente[0][0] < caliente.at(-1)![0], "el agua caliente no va al radiador");
}

console.log("Uniones permitidas, y solo en su lugar:");
for (const union of UNIONES)
  console.log(
    `  ${union.entre.join(" / ")}: ${union.razon}${usadas.has(union) ? "" : " (no se tocan)"}`
  );
console.log(
  fallas.length
    ? `\n${fallas.length} problemas\n${fallas.join("\n")}`
    : `\nTodo bien: nada se atraviesa en ${VUELTA} posiciones del ventilador y ${PASOS} de las fichas`
);
if (fallas.length) process.exit(1);
