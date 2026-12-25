/**
 * Comprueba la suspensión y los frenos de "Cómo funciona tu carro": que nada se atraviese mientras
 * se mueven, que cada cosa toque lo que debe y nada más, que no haya brincos y cuánto pesan. Usa las
 * mismas formas y los mismos lugares que dibuja la página. Se corre desde la carpeta del sitio:
 *
 *   node scripts-carro/revisar-ruedas.ts
 */
import { registerHooks } from "node:module";
import { Matrix4, type BufferGeometry } from "three";
import type { LugarEnCarro, ParteDe } from "../src/components/carro/piezas/partes";
import type { EstadoFrenos } from "../src/components/carro/piezas/frenos";
import type { EstadoSuspension } from "../src/components/carro/piezas/suspension";
import type { Cuerpo, Punto } from "./cruces";

registerHooks({
  resolve: (nombre, contexto, seguir) =>
    seguir(/^\.\.?\/(.*\/)?[^./]+$/.test(nombre) ? `${nombre}.ts` : nombre, contexto),
});
const { cruces, cuerpo, mover, adentro, dondeEstan } = await import("./cruces");
const todo = await import("../src/components/carro/piezas/index");
const sus = await import("../src/components/carro/piezas/suspension");
const fre = await import("../src/components/carro/piezas/frenos");
const arranque = performance.now();
const { RUEDA } = todo;

const fallas: string[] = [];
const exigir = (bien: boolean, mensaje: string) => {
  if (!bien && !fallas.includes(mensaje)) fallas.push(mensaje);
};
const mm = (v: number) => `${(v * 100).toFixed(1)} mm`;

// ---- Peso y tiempo ----

type Parte<E> = ParteDe<E>;
const deSistema = <E>(piezas: Record<string, readonly Parte<E>[]>) =>
  Object.entries(piezas).flatMap(([pieza, partes]) =>
    partes.map((parte) => ({ pieza, parte: parte as Parte<E> }))
  );
const SUSPENSION = deSistema<EstadoSuspension>(sus.PIEZAS_SUSPENSION);
const FRENOS = deSistema<EstadoFrenos>(fre.PIEZAS_FRENOS);
const triangulos = (g: BufferGeometry) => (g.index?.count ?? g.getAttribute("position").count) / 3;

// Las llantas y el motor no son de estos sistemas: se hacen antes para no contarlos
todo.TAREAS.forEach((hacer) => hacer());
const pesar = <E>(nombre: string, partes: { pieza: string; parte: Parte<E> }[], inicio: E) => {
  const antes = performance.now();
  partes.forEach(({ parte }) => parte.trozos());
  const tiempo = performance.now() - antes;
  let [total, dibujos] = [0, 0];
  console.log(nombre);
  for (const { pieza, parte } of partes) {
    const veces = parte.lugares(inicio).length;
    const una = parte.trozos().reduce((s, { forma }) => s + triangulos(forma), 0);
    total += una * veces;
    dibujos += veces * parte.trozos().length;
    console.log(
      `  ${pieza.padEnd(13)}${parte.nombre.padEnd(28)}${String(una * veces).padStart(6)}${veces > 1 ? `  ${veces} × ${una}` : ""}`
    );
    exigir(
      parte.trozos().every(({ pincel }) => (pincel === "pasta") === (parte.nombre === "balata")) ||
        parte.nombre === "balata",
      `${parte.nombre} lleva rosa`
    );
    for (const { forma } of parte.trozos())
      for (const atributo of ["position", "normal"])
        exigir(
          forma.getAttribute(atributo).array.every(Number.isFinite),
          `${parte.nombre} tiene números inválidos en ${atributo}`
        );
  }
  console.log(
    `  total ${total} triángulos (límite 60000), ${dibujos} dibujos, ${tiempo.toFixed(0)} ms (límite 150)`
  );
  exigir(total <= 60_000, `${nombre}: pesa ${total} triángulos`);
  exigir(tiempo <= 150, `${nombre}: tarda ${tiempo.toFixed(0)} ms`);
};
// El segundo en medirse ya encuentra todo caliente; por eso va primero el que más pesa
pesar("Frenos", FRENOS, fre.ESTADO_FRENOS);
pesar("Suspensión", SUSPENSION, sus.ESTADO_SUSPENSION);

// ---- Uniones de verdad: solo aquí se permite que dos piezas se toquen ----

type Union = { entre: [string, string]; razon: string; donde: (p: Punto) => boolean };
const cerca = (v: number, de: number, a: number) => v > de - 0.01 && v < a + 0.01;
/** Pared del hueco de una llanta: por ahí salen de la carrocería la suspensión y la manguera. */
const enHueco = ([x, y, z]: Punto) =>
  [RUEDA.adelante, RUEDA.atras].some((rueda) => {
    const r = Math.hypot(x - rueda, y - RUEDA.altura);
    return r < 4.6 && (cerca(Math.abs(z), 4.3, 5.1) || (Math.abs(z) > 4.3 && r > 3.5));
  });
const enCiclo = (p: Punto, x: number, y: number, r: number) => Math.hypot(p[0] - x, p[1] - y) < r;
const siempre = () => true;
const BALATA_CIERRA = RUEDA.lado - 0.125;
const PARED = "carrocería";
const UNIONES: Union[] = [
  // Suspensión
  {
    entre: ["resorte", "cuerpo del amortiguador"],
    razon: "el resorte se apoya en el plato",
    donde: ([, y]) => cerca(y, 6.78, 6.8 + sus.TOPE.alto),
  },
  {
    entre: ["resorte", "topes de adelante"],
    razon: "el resorte se apoya en su tope de arriba",
    donde: ([, y]) => cerca(y, 8.7, 9.15),
  },
  {
    entre: ["vástago del amortiguador", "topes de adelante"],
    razon: "el vástago va atornillado al tope de arriba",
    donde: ([x, , z]) => Math.hypot(x - RUEDA.adelante, Math.abs(z) - 5.55) < 0.14,
  },
  {
    entre: ["cuerpo del amortiguador", "mangueta"],
    razon: "el amortiguador va atornillado a la mangueta",
    donde: ([, y, z]) => cerca(y, 3.5, 5.1) && cerca(Math.abs(z), 5.6, 5.9),
  },
  {
    entre: ["horquilla", "mangueta"],
    razon: "la rótula entra en la mangueta",
    donde: ([x, y]) => Math.abs(x - RUEDA.adelante) < 0.45 && cerca(y, 2.05, 3.45),
  },
  {
    entre: ["horquilla", "topes de adelante"],
    razon: "la horquilla gira en el perno de su soporte",
    donde: ([, y, z]) => Math.hypot(y - 2.25, Math.abs(z) - 3.65) < 0.35,
  },
  {
    entre: ["mangueta", "maza de adelante"],
    razon: "la maza va montada en la mangueta",
    donde: ([, , z]) => cerca(Math.abs(z), 5.86, 5.94),
  },
  {
    entre: ["brazo de atrás", "resorte de atrás"],
    razon: "el resorte se apoya en su asiento",
    donde: ([, y]) => cerca(y, 3.6, 3.95),
  },
  {
    entre: ["topes de atrás", "resorte de atrás"],
    razon: "el resorte se apoya en su tope de arriba",
    donde: ([, y]) => cerca(y, 6.7, 7.1),
  },
  {
    entre: ["brazo de atrás", "tubo de atrás"],
    razon: "el amortiguador va atornillado al brazo",
    donde: (p) => enCiclo(p, RUEDA.atras - 0.8, 3.3, 0.5),
  },
  // Frenos
  {
    entre: ["pedal", "soporte del pedal"],
    razon: "el pedal cuelga de su perno",
    donde: (p) => enCiclo(p, 8.45, 6.35, 0.1),
  },
  {
    entre: ["pedal", "varilla del pedal"],
    razon: "la varilla va enganchada al perno del pedal",
    donde: ([, y, z]) => cerca(y, 5.1, 5.6) && cerca(z, -3.76, -3.24),
  },
  {
    entre: ["varilla del pedal", "émbolo"],
    razon: "la varilla empuja al émbolo",
    donde: ([x]) => cerca(x, 9.3, 10.2),
  },
  {
    entre: ["soporte del pedal", "cilindro maestro"],
    razon: "el cilindro maestro va atornillado a la pared de la cabina",
    donde: ([x]) => cerca(x, 9.17, 9.23),
  },
  {
    entre: ["émbolo", "líquido del maestro"],
    razon: "el líquido toca al émbolo",
    donde: siempre,
  },
  {
    entre: ["cilindro maestro", "líquido del maestro"],
    razon: "el líquido llena el cilindro",
    donde: ([x]) => cerca(x, 10.84, 10.88),
  },
  {
    entre: ["cilindro maestro", "tubo"],
    razon: "el tubo sale del cilindro maestro",
    donde: ([x]) => cerca(x, 10.9, 11.2),
  },
  {
    entre: ["tubo", "ficha de líquido"],
    razon: "las fichas van ensartadas en el tubo",
    donde: siempre,
  },
  {
    entre: ["tubo", "cáliper"],
    razon: "la manguera entra en la conexión del cáliper",
    donde: ([x, y, z]) => Math.hypot(x - 9.82, y - 3.06) < 0.16 && cerca(z, -5.6, -4.98),
  },
  {
    entre: ["pistón", "líquido del cáliper"],
    razon: "el líquido toca al pistón",
    donde: siempre,
  },
  {
    entre: ["cáliper", "soporte del cáliper"],
    razon: "la oreja del cáliper corre sobre el perno del soporte",
    donde: ([x, y]) => {
      const a = 0.655;
      return enCiclo([x, y, 0], 11 - 1.61 * Math.cos(a), 3.26 - 1.61 * Math.sin(a), 0.06);
    },
  },
  {
    entre: ["disco", "maza"],
    razon: "la campana va montada en la maza",
    donde: ([x, y]) => Math.hypot(x - RUEDA.adelante, y - RUEDA.altura) < 0.72,
  },
  {
    entre: ["mangueta", "soporte del cáliper"],
    razon: "el soporte va atornillado a la mangueta",
    donde: ([, , z]) => cerca(z, -5.94, -5.86),
  },
  // Con lo demás del carro
  ...[
    "vástago del amortiguador",
    "cuerpo del amortiguador",
    "resorte",
    "horquilla",
    "brazo de atrás",
    "topes de atrás",
    "resorte de atrás",
    "tubo de atrás",
    "vástago de atrás",
    "tubo",
    "ficha de líquido",
  ].map((n): Union => ({
    entre: [n, PARED],
    razon: "cruza la pared del hueco de la llanta",
    donde: enHueco,
  })),
];
const usadas = new Set<Union>();
const anotar = (a: Cuerpo, b: Cuerpo, cuando: string) => {
  let puntos = cruces(a, b);
  if (!puntos.length) return;
  const union = UNIONES.find(({ entre }) => entre.includes(a.nombre) && entre.includes(b.nombre));
  if (union) {
    usadas.add(union);
    puntos = puntos.filter((p) => !union.donde(p));
  }
  const cual = `${a.nombre} / ${b.nombre}`;
  if (puntos.length && !fallas.some((f) => f.startsWith(cual)))
    fallas.push(`${cual}: se atraviesan ${cuando} (${dondeEstan(puntos)})`);
};

// ---- Las piezas en su lugar ----

const m4 = new Matrix4();
const matriz = ({ en, giro, eje = "z", escala = [1, 1, 1] }: LugarEnCarro) => {
  const m = new Matrix4();
  if (eje === "x") m.makeRotationX(giro);
  else if (eje === "y") m.makeRotationY(giro);
  else m.makeRotationZ(giro);
  return m.multiply(m4.makeScale(...(escala as Punto))).setPosition(en[0], en[1], en[2]);
};
const formas = new Map<unknown, Cuerpo>();
const enSuLugar = <E>(parte: Parte<E>, estado: E) => {
  let forma = formas.get(parte);
  if (!forma)
    formas.set(
      parte,
      (forma = cuerpo(
        parte.nombre,
        parte.trozos().map((t) => t.forma)
      ))
    );
  return parte
    .lugares(estado)
    .filter(({ escala }) => !escala || Math.min(...escala.map(Math.abs)) > 0.02)
    .map((l) => mover(forma, matriz(l)));
};
const subir = (y: number) => new Matrix4().makeTranslation(0, y, 0);
const cascaron = cuerpo("carrocería", [todo.CARROCERIA.cuerpo()]);
const motor = [...Object.values(todo.MOTOR), ...Object.values(todo.VECINOS)]
  .flat()
  .flatMap((parte) => {
    const forma = cuerpo(
      parte.nombre,
      parte.trozos().map((t) => t.forma)
    );
    const [mx, my, mz] = todo.LUGAR_MOTOR;
    return parte
      .lugares(0.6)
      .map(({ en: [x, y, z], giro }) =>
        mover(forma, matriz({ en: [x + mx, y + my, z + mz], giro }))
      );
  });
const unaLlanta = cuerpo(
  "llanta",
  [...todo.LLANTA_3D.hule(), ...todo.LLANTA_3D.rin()].map((t) => t.forma)
);
const llantas = (sube: number, gira: number) =>
  todo.LUGARES_LLANTAS.map(({ en, espejo }) => ({
    en,
    cuerpo: mover(
      unaLlanta,
      matriz({
        en: [en[0], en[1] + (en[0] > 0 ? sube : 0), en[2]],
        giro: gira,
        escala: [1, 1, espejo],
      })
    ),
  }));

// ---- Primero, que el revisor sí detecte lo que está mal ----

{
  const [adelante] = llantas(0, 0);
  const tope = SUSPENSION.find(({ parte }) => parte.nombre === "tope del piso")!.parte;
  const encimada = enSuLugar(tope, { tiempo: 1.2, termino: false }).some(
    (c) => cruces(c, adelante.cuerpo).length > 0
  );
  const parteBalata = FRENOS.find(({ parte }) => parte.nombre === "balata")!.parte;
  const parteDisco = FRENOS.find(({ parte }) => parte.nombre === "disco")!.parte;
  const pisado = { ...fre.ESTADO_FRENOS, pisada: 1 };
  const metida = enSuLugar(parteBalata, pisado).some((b, i) =>
    cruces(
      mover(b, new Matrix4().makeTranslation(0, 0, i ? -0.01 : 0.01)),
      enSuLugar(parteDisco, pisado)[0]
    ).some(([, , z]) => Math.abs(z + BALATA_CIERRA) > 1e-3)
  );
  if (!encimada || !metida)
    throw new Error("El revisor no detectó los choques puestos a propósito");
  console.log(
    "Prueba del revisor: detecta una llanta que no sube al pasar el tope y una balata metida 1 mm"
  );
}

// ---- Suspensión: el recorrido completo ----

const parteDe = <E>(partes: { parte: Parte<E> }[], nombre: string) =>
  partes.find(({ parte }) => parte.nombre === nombre)!.parte;
/** Mínimo y máximo de una pieza en un eje; `si` escoge qué puntos cuentan. */
const alcance = (c: Cuerpo, eje: number, si: (p: Punto) => boolean = () => true): Punto => {
  let [a, b] = [Infinity, -Infinity];
  for (let i = 0; i < c.t.length; i += 3) {
    if (!si([c.t[i], c.t[i + 1], c.t[i + 2]])) continue;
    a = Math.min(a, c.t[i + eje]);
    b = Math.max(b, c.t[i + eje]);
  }
  return [a, b, 0];
};
{
  let [hundida, despegada, sube, baja, largoMenor, largoMayor, mete] = [0, 0, 0, 0, 9, 0, 0];
  let [topeAtras, posturas] = [Infinity, 0];
  const PASO = 0.05;
  for (let tiempo = 0; tiempo <= sus.DURACION_TOPE + 1e-9; tiempo += PASO) {
    posturas++;
    const estado = { tiempo, termino: false };
    const cuando = `a los ${tiempo.toFixed(2)} s`;
    const { llanta, carroceria, topeX } = sus.movimientoSuspension(estado);
    const ahora = SUSPENSION.flatMap(({ parte }) => enSuLugar(parte, estado));
    const ruedas = llantas(llanta.sube, llanta.gira);
    ahora.forEach((a, i) => {
      for (const b of ahora.slice(i + 1)) anotar(a, b, cuando);
      // El contacto de la llanta con el tope se mide abajo, punto por punto
      if (a.nombre !== "tope del piso")
        for (const { cuerpo: b } of ruedas) if (b) anotar(a, b, cuando);
      const quieta = mover(a, subir(-carroceria.sube));
      if (tiempo === 0 || a.nombre !== "tope del piso") {
        anotar(quieta, cascaron, cuando);
        for (const b of motor) anotar(quieta, b, cuando);
      }
    });
    for (const { cuerpo: rueda, en } of ruedas) {
      anotar(mover(rueda, subir(-carroceria.sube)), cascaron, cuando);
      // Llanta contra piso y tope: nunca se hunde y nunca se despega
      const [lugar] = parteDe(SUSPENSION, "tope del piso").lugares(estado);
      const [ancho, alto] = lugar.escala!;
      let libre = Infinity;
      for (let i = 0; i < rueda.t.length; i += 3) {
        const u = (rueda.t[i] - topeX) / ancho;
        libre = Math.min(libre, rueda.t[i + 1] - alto * sus.alturaTope(u));
      }
      hundida = Math.min(hundida, libre);
      despegada = Math.max(despegada, libre);
      if (en[0] < 0 && alto > 0.001)
        topeAtras = Math.min(topeAtras, topeX - sus.TOPE.medio * ancho - (en[0] + RUEDA.altura));
    }
    sube = Math.max(sube, llanta.sube);
    baja = Math.min(baja, carroceria.sube);
    // Resorte siempre apoyado en sus dos lados
    const [resorte] = enSuLugar(parteDe(SUSPENSION, "resorte"), estado);
    const [r0, r1] = alcance(resorte, 1);
    largoMenor = Math.min(largoMenor, r1 - r0);
    largoMayor = Math.max(largoMayor, r1 - r0);
    const plato = 6.8 + llanta.sube;
    const arriba = 8.95 + carroceria.sube;
    exigir(cerca(plato - r0, 0, 0.02), `el resorte se despega del plato ${cuando}`);
    exigir(cerca(r1 - arriba, 0, 0.02), `el resorte se despega de su tope ${cuando}`);
    const [atras] = enSuLugar(parteDe(SUSPENSION, "resorte de atrás"), estado);
    const [a0, a1] = alcance(atras, 1);
    exigir(
      cerca(a1 - 6.9 - carroceria.sube, 0, 0.02) &&
        cerca(3.76 + 0.351 * carroceria.sube - a0, 0, 0.03),
      `el resorte de atrás se despega ${cuando}`
    );
    // Vástagos: su émbolo se queda adentro del tubo, entre el fondo y la boca
    const [vastago] = enSuLugar(parteDe(SUSPENSION, "vástago del amortiguador"), estado);
    const punta = alcance(vastago, 1)[0];
    const [fondo, boca] = [3.76 + llanta.sube, 7.24 + llanta.sube];
    mete = Math.max(mete, punta < boca ? boca - punta : 0);
    exigir(punta > fondo + 0.02, `el vástago pega en el fondo ${cuando}`);
    exigir(punta + 0.24 < boca - 0.3, `el vástago se sale del tubo ${cuando}`);
    const deAtras = [
      parteDe(SUSPENSION, "tubo de atrás").lugares(estado)[0],
      parteDe(SUSPENSION, "vástago de atrás").lugares(estado)[0],
    ];
    const separacion = Math.hypot(
      deAtras[0].en[0] - deAtras[1].en[0],
      deAtras[0].en[1] - deAtras[1].en[1]
    );
    exigir(
      separacion - 4.1 > 0.3 && separacion - 4.1 + 0.24 < 2.9,
      `el vástago de atrás no cabe en su tubo ${cuando}`
    );
    // La rótula de la horquilla sigue a la mangueta
    const [h] = parteDe(SUSPENSION, "horquilla").lugares(estado);
    const rotula = h.en[1] - sus.HORQUILLA.largo * Math.sin(h.giro);
    exigir(
      Math.abs(rotula - 2.25 - llanta.sube) < 1e-9,
      `la horquilla no llega a la mangueta ${cuando}`
    );
  }
  console.log(`Suspensión: ${posturas} posturas, cada ${PASO} s`);
  console.log(
    `  la llanta sube ${mm(sube)}; contra piso y tope se hunde a lo más ${mm(-hundida)} y se despega ${mm(despegada)}`
  );
  console.log(
    `  la carrocería baja hasta ${mm(baja)} en el rebote; el resorte mide de ${mm(largoMenor)} a ${mm(largoMayor)}`
  );
  console.log(
    `  el vástago llega a meterse ${mm(mete)}; el tope se esfuma a ${mm(topeAtras)} de las llantas de atrás`
  );
  // Las esquinas de los tacos salen 0.7 mm del radio de la llanta, también en el piso
  exigir(-hundida < 0.01, `la llanta se encima ${mm(-hundida)} en el piso o el tope`);
  exigir(despegada < 0.012, `la llanta se despega ${mm(despegada)}`);
  exigir(topeAtras > 0, "el tope alcanza a las llantas de atrás");
  const fin = sus.movimientoSuspension({ tiempo: sus.DURACION_TOPE, termino: true });
  exigir(
    fin.llanta.sube === 0 &&
      fin.carroceria.sube === 0 &&
      Math.abs(fin.llanta.gira + 2 * Math.PI) < 1e-9,
    "la suspensión no termina en reposo exacto"
  );
}

// ---- Frenos: el pedal de arriba a abajo ----

{
  const PASOS = 24;
  const fijas = FRENOS.filter(({ parte }) => !parte.mueve).flatMap(({ parte }) =>
    enSuLugar(parte, fre.ESTADO_FRENOS)
  );
  const ruedas = llantas(0, 0.3).filter(({ en }) => en !== fre.LLANTA_ESCONDIDA.en);
  exigir(ruedas.length === 3, "no se esconde una sola llanta");
  const deFuera = [cascaron, ...motor, ...ruedas.map((r) => r.cuerpo)];
  fijas.forEach((a, i) => {
    for (const b of [...fijas.slice(i + 1), ...deFuera]) anotar(a, b, "siempre");
  });
  for (let i = 0; i <= PASOS; i++) {
    const pisada = i / PASOS;
    // El disco se repite cada quinto de vuelta
    const estado = { ...fre.ESTADO_FRENOS, pisada, giro: ((i % 8) / 8) * ((2 * Math.PI) / 5) };
    const cuando = `con el pedal al ${Math.round(pisada * 100)} %`;
    const ahora = FRENOS.filter(({ parte }) => parte.mueve).flatMap(({ parte }) =>
      enSuLugar(parte, estado)
    );
    ahora.forEach((a, k) => {
      for (const b of [...fijas, ...ahora.slice(k + 1), ...deFuera]) anotar(a, b, cuando);
    });
    const l = fre.lugaresFreno(pisada);
    // El émbolo no se sale ni pega en el fondo, y el pistón sigue dentro de su barreno
    exigir(l.embolo - 0.26 > 9.2 && l.embolo < 10.7, `el émbolo se sale del cilindro ${cuando}`);
    const [boca, espalda] = [-0.62 + l.caliper, -l.piston - 0.56];
    exigir(boca - espalda > 0.12, `el pistón se sale del barreno ${cuando}`);
    exigir(espalda - (-1.22 + l.caliper) > 0.04, `el pistón pega en el fondo ${cuando}`);
  }
  // Lo que de verdad hay entre la pasta y el disco, medido en los triángulos
  const medir = (pisada: number) => {
    const estado = { ...fre.ESTADO_FRENOS, pisada };
    const [disco] = enSuLugar(parteDe(FRENOS, "disco"), estado);
    // Solo la cara de fricción: la campana sale más
    const cara = alcance(disco, 2, ([x, y]) => Math.hypot(x - 11, y - 3.26) > 0.9);
    const [fuera, dentro] = enSuLugar(parteDe(FRENOS, "balata"), estado).map((b) => alcance(b, 2));
    return [cara[0] - fuera[1], dentro[0] - cara[1]];
  };
  const [suelto, pisado] = [medir(0), medir(1)];
  console.log(`Frenos: ${PASOS + 1} posturas del pedal, con el disco en 8 giros`);
  console.log(
    `  entre balata y disco: suelto ${suelto.map((v) => v.toFixed(4)).join(" y ")}; pisado ${pisado.map((v) => v.toFixed(5)).join(" y ")}`
  );
  exigir(
    suelto.every((v) => Math.abs(v - fre.HOLGURA) < 1e-5),
    "la balata suelta no queda a su holgura"
  );
  exigir(
    pisado.every((v) => Math.abs(v) < 1e-5),
    "la balata pisada no queda en contacto exacto"
  );
  const { embolo } = fre.lugaresFreno(1);
  console.log(
    `  el émbolo avanza ${mm(embolo - fre.lugaresFreno(0).embolo)}; el pistón, ${mm(fre.lugaresFreno(0).piston - fre.lugaresFreno(1).piston)}`
  );
  const alto = alcance(enSuLugar(parteDe(FRENOS, "pedal"), fre.ESTADO_FRENOS)[0], 1);
  console.log(`  el pedal mide ${mm(alto[1] - alto[0])} de alto`);
  exigir(cerca(alto[1] - alto[0], 2.5, 3), "el pedal no es de tamaño real");

  // Orden: pedal, líquido y pistón, balata de afuera, y el disco solo frena cuando ya apretaron
  const empieza = (que: (l: ReturnType<typeof fre.lugaresFreno>) => number) => {
    const reposo = que(fre.lugaresFreno(0));
    for (let p = 0; p <= 1; p += 0.001)
      if (Math.abs(que(fre.lugaresFreno(p)) - reposo) > 0.002) return p;
    return 1;
  };
  const orden = [
    empieza((l) => l.angulo),
    empieza((l) => l.fichas),
    empieza((l) => l.piston),
    empieza((l) => l.balatas.afuera),
  ];
  exigir(
    orden.every((v, i) => i === 0 || v > orden[i - 1]),
    "las piezas del freno no se mueven en orden"
  );
}

// ---- Nada quedó completo dentro de otra cosa ----

const revisarAdentro = (cuerpos: Cuerpo[], macizos: Cuerpo[], cuando: string) => {
  for (const b of macizos) {
    const cajon = [0, 1, 2].map((e) => alcance(b, e));
    for (const a of cuerpos) {
      if (a === b) continue;
      if (UNIONES.some(({ entre }) => entre.includes(a.nombre) && entre.includes(b.nombre)))
        continue;
      for (let i = 0; i < a.t.length; i += 9 * 41) {
        const p: Punto = [a.t[i], a.t[i + 1], a.t[i + 2]];
        if (p.some((v, e) => v < cajon[e][0] || v > cajon[e][1])) continue;
        exigir(!adentro(p, b), `${a.nombre} quedó dentro de ${b.nombre} ${cuando}`);
      }
    }
  }
};
const sinPared = motor.filter(({ nombre }) =>
  ["bloque", "cárter", "caja de velocidades", "filtro de aire", "alternador"].includes(nombre)
);
for (const tiempo of [0, 1.2]) {
  const c = SUSPENSION.flatMap(({ parte }) => enSuLugar(parte, { tiempo, termino: false }));
  revisarAdentro(c, [...c, ...(tiempo ? [] : sinPared)], `a los ${tiempo} s`);
}
for (const pisada of [0, 1]) {
  const c = FRENOS.flatMap(({ parte }) => enSuLugar(parte, { ...fre.ESTADO_FRENOS, pisada }));
  revisarAdentro(c, [...c, ...sinPared], `con la pisada en ${pisada}`);
}

// ---- Movimiento en el tiempo: sin brincos, con cuadros disparejos y cambios a medio camino ----

let semilla = 7;
const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
const cambioDeGiro = (a: number, b: number) => {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return Math.min(d, 2 * Math.PI - d);
};
const simular = <E extends object>(
  nombre: string,
  partes: { parte: Parte<E> }[],
  sistema: {
    inicio: E;
    avanzar: (e: E, activo: boolean, dt: number) => E;
    quieto: (e: E, activo: boolean) => boolean;
  },
  /** Lo más rápido que se mueve algo: unidades y radianes por segundo. */
  limite: { corre: number; gira: number }
) => {
  let [corre, gira, cambios, cuadros] = [0, 0, 0, 0];
  const comparar = (a: E, b: E, dt: number) => {
    for (const { parte } of partes) {
      const [antes, luego] = [parte.lugares(a), parte.lugares(b)];
      exigir(antes.length === luego.length, `${parte.nombre} cambia de cantidad`);
      antes.forEach((u, i) => {
        const v = luego[i];
        const [s, t] = [u.escala ?? [1, 1, 1], v.escala ?? [1, 1, 1]];
        // Lo que está escondido puede cambiar de lugar sin que se note
        if (Math.abs(s[1]) < 0.001 && Math.abs(t[1]) < 0.001) return;
        const paso = Math.max(
          Math.hypot(...u.en.map((w, e) => w - v.en[e])),
          ...s.map((w, e) => Math.abs(w - t[e]))
        );
        corre = Math.max(corre, paso / dt);
        gira = Math.max(gira, cambioDeGiro(u.giro, v.giro) / dt);
      });
    }
  };
  for (let vez = 0; vez < 60; vez++) {
    let estado = Object.freeze(sistema.inicio);
    let activo = false;
    exigir(sistema.quieto(estado, false), `${nombre}: no empieza quieto`);
    let falta = 0;
    for (let k = 0; k < 400; k++) {
      if (falta <= 0) {
        activo = !activo;
        cambios++;
        falta = azar() < 0.3 ? 5 + 3 * azar() : 3 * azar();
      }
      const dt = 0.002 + 0.048 * azar();
      falta -= dt;
      const luego = Object.freeze(sistema.avanzar(estado, activo, dt));
      cuadros++;
      if (sistema.quieto(estado, activo))
        exigir(luego === estado, `${nombre}: se mueve cuando ya estaba quieto`);
      exigir(
        Object.values(luego).every((v) => typeof v === "boolean" || Number.isFinite(v)),
        `${nombre}: el estado tiene números inválidos`
      );
      comparar(estado, luego, dt);
      estado = luego;
    }
    // Se deje como se deje, siempre termina quieto
    for (const final of [true, false]) {
      let segundos = 0;
      let e = estado;
      while (!sistema.quieto(e, final) && segundos < 12) {
        e = Object.freeze(sistema.avanzar(e, final, 0.03));
        segundos += 0.03;
      }
      exigir(sistema.quieto(e, final), `${nombre}: no se detiene con activo ${final}`);
    }
  }
  console.log(
    `  ${nombre}: ${cuadros} cuadros con ${cambios} cambios; lo más rápido va a ${corre.toFixed(1)} unidades/s y ${gira.toFixed(1)} rad/s`
  );
  exigir(corre < limite.corre, `${nombre}: hay un brinco de ${corre.toFixed(1)} unidades/s`);
  exigir(gira < limite.gira, `${nombre}: hay un brinco de ${gira.toFixed(1)} rad/s`);
};
console.log("Simulación con cuadros de 2 a 50 ms, prendiendo y apagando a medio camino");
simular(
  "suspensión",
  SUSPENSION,
  {
    inicio: sus.ESTADO_SUSPENSION,
    avanzar: sus.avanzarSuspension,
    quieto: sus.quietoSuspension,
  },
  // El tope pasa a 8.9 unidades/s, y tres veces más rápido cuando se quita la acción
  { corre: 28, gira: 9 }
);
simular(
  "frenos",
  FRENOS,
  { inicio: fre.ESTADO_FRENOS, avanzar: fre.avanzarFrenos, quieto: fre.quietoFrenos },
  // Lo más rápido son las fichas al crecer o encogerse en las puntas del tubo
  { corre: 7, gira: 4.8 }
);

// Cuánto dura cada acción de principio a fin
{
  const dt = 1 / 60;
  let s = sus.ESTADO_SUSPENSION;
  let t = 0;
  for (; !sus.quietoSuspension(s, true); t += dt) s = sus.avanzarSuspension(s, true, dt);
  exigir(s.termino, "la suspensión no avisa que terminó");
  exigir(
    sus.avanzarSuspension(s, false, dt) === sus.ESTADO_SUSPENSION,
    "la suspensión no regresa a su estado inicial"
  );
  let f = fre.ESTADO_FRENOS;
  const marcas: Record<string, number> = {};
  let u = 0;
  for (; !fre.quietoFrenos(f, true); u += dt) {
    f = fre.avanzarFrenos(f, true, dt);
    if (f.pisada > 0) marcas.baja ??= u;
    if (f.pisada === 1) marcas.aprieta ??= u;
    if (f.pisada < 1 && f.pisada > 0)
      exigir(f.velocidad > 4, "el disco frena antes de que aprieten las balatas");
  }
  let w = 0;
  for (; !fre.quietoFrenos(f, false); w += dt) {
    f = fre.avanzarFrenos(f, false, dt);
    if (f.pisada > 0) exigir(f.velocidad === 0, "el disco gira antes de que suelte el pedal");
  }
  console.log(
    `Duración: suspensión ${t.toFixed(2)} s; al pisar, el pedal baja a los ${marcas.baja.toFixed(2)} s, aprieta a los ${marcas.aprieta.toFixed(2)} s y se detiene a los ${u.toFixed(2)} s; al soltar, ${w.toFixed(2)} s`
  );
}

console.log("Uniones permitidas, y solo en su lugar:");
for (const union of UNIONES)
  console.log(
    `  ${union.entre.join(" / ")}: ${union.razon}${usadas.has(union) ? "" : " (no se tocan)"}`
  );
console.log(`Revisión hecha en ${((performance.now() - arranque) / 1000).toFixed(1)} s`);
console.log(
  fallas.length
    ? `\n${fallas.length} problemas\n${fallas.join("\n")}`
    : "\nTodo bien: nada se atraviesa ni brinca en todo el recorrido"
);
if (fallas.length) process.exit(1);
