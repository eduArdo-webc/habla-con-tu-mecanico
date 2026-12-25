/**
 * Comprueba, a lo largo del video de "servicio", que nada se atraviese y que nada brinque.
 * Usa las mismas formas y los mismos tiempos que el video. Se corre con: pnpm revisar:servicio
 */
import { Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import * as m from "../src/carro/motor.ts";
import { FPS } from "../src/guion.ts";
import { ADITIVOS, BOCA, garrafa, tapaGarrafa } from "../src/servicio/botes.ts";
import { caida, lugarGota } from "../src/servicio/chorro.ts";
import * as g from "../src/servicio/guion.ts";
import * as l from "../src/servicio/lugares.ts";
import * as c from "../src/servicio/motorCorte.ts";
import * as p from "../src/servicio/piezas.ts";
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
type Punto = readonly [number, number, number];
const mueve = ([x, y, z]: Punto | Vector3) => new Matrix4().makeTranslation(x, y, z);
const gira = (eje: "x" | "y" | "z", angulo: number) =>
  new Matrix4().makeRotationFromQuaternion(
    new Quaternion().setFromAxisAngle(
      new Vector3(eje === "x" ? 1 : 0, eje === "y" ? 1 : 0, eje === "z" ? 1 : 0),
      angulo
    )
  );
const junta = (...matrices: Matrix4[]) => matrices.reduce((a, b) => a.multiply(b), new Matrix4());
const deTrozos = (nombre: string, trozos: { forma: BufferGeometry }[], en = new Matrix4()) =>
  cuerpo(
    nombre,
    trozos.map(({ forma }) => forma),
    en
  );
const revisar = (pieza: Cuerpo, contra: Cuerpo[], s: number, permite: string[] = []) => {
  for (const otra of contra) {
    if (permite.includes(otra.nombre)) continue;
    const puntos = cruces(pieza, otra);
    exigir(
      !puntos.length,
      `${pieza.nombre} / ${otra.nombre}: se enciman en ${s.toFixed(2)} s (${puntos.length ? dondeEstan(puntos) : ""})`
    );
  }
};

// ---- Lo que no se mueve ----

const LUGAR_BANDA = [
  m.geometriaBanda(),
  ...(["ciguenal", "bomba", "alternador"] as const).flatMap((nombre) =>
    m
      .partesPolea(nombre)
      .map((forma) => forma.translate(m.POLEAS[nombre].en[0], m.POLEAS[nombre].en[1], 0))
  ),
];
const motor = deTrozos("motor", c.motorCorte());
const fijos = [
  motor,
  cuerpo("bandas", LUGAR_BANDA),
  cuerpo("alternador", m.partesAlternador()),
  cuerpo("caja de velocidades", [...m.partesCaja(), ...m.partesSelector()]),
  cuerpo("poste", p.partesPoste()),
];
const charola = cuerpo("charola", p.partesCharola(), mueve(g.LUGAR_CHAROLA));
const bujia = [...m.partesPorcelana(), ...m.partesMetalBujia()];
const bujias = m.CILINDROS.map((_, i) => cuerpo("bujías", bujia, mueve(m.LUGAR_BUJIA(i))));
const filtro = cuerpo("filtro de aceite", [...m.partesBote(), ...m.partesFranja()]);
const taponVaciado = cuerpo("tapón de vaciado", m.partesTaponVaciado());
const taponAceite = cuerpo("tapón de aceite", m.partesTaponAceite());
const adentro = deTrozos("pistones", c.adentro());

revisar(charola, fijos, 0);
for (const una of bujias) revisar(una, [adentro], 0);
revisar(adentro, [cuerpo("cárter", m.partesTapaBanda())], 0);

// ---- Toma 1 ----

const POR_FUERA = 0.02; // el asiento del tapón toca su lugar; se compara ya un poco salido
for (const s of cuadros(5, g.TOMAS.menor + 0.6, 2)) {
  const e = g.estadoMotor(s);
  const piezas: Cuerpo[] = [];

  const abajo = mover(
    taponVaciado,
    junta(mueve(l.lugarTaponVaciado(e.taponVaciado)), gira("z", m.TAPON_VACIADO.angulo))
  );
  // Mientras se desenrosca, la rosca va adentro del cárter
  if (e.taponVaciado.gira > 0.9) revisar(abajo, fijos, s);
  piezas.push(abajo);

  const arriba = mover(taponAceite, mueve(l.lugarTaponAceite(e.taponAceite)));
  if (e.taponAceite.gira > POR_FUERA && e.taponAceite.aparta < 0.98)
    revisar(arriba, [...fijos, ...bujias], s);
  piezas.push(arriba);

  const viejo = l.lugarFiltroViejo(e.filtroViejo);
  const suelto = mover(
    filtro,
    junta(mueve(viejo.en), gira("y", viejo.haciaAbajo), gira("x", viejo.giro))
  );
  // La rosca del motor entra en el filtro; el empaque toca su base
  if (e.filtroViejo.gira > 0.05) revisar(suelto, fijos, s);
  if (s > 11.6) revisar(suelto, [charola, ...piezas], s);

  if (e.filtroNuevo.seVe > 0) {
    const n = l.lugarFiltroNuevo(e.filtroNuevo);
    const nuevo = mover(filtro, junta(mueve(n.en), gira("x", n.giro)));
    if (e.filtroNuevo.gira < 0.95) revisar(nuevo, fijos, s);
    revisar(nuevo, [charola, suelto, ...piezas], s);
  }

  if (e.garrafa.seVe > 0) {
    const { boca, frente, inclina } = l.lugarGarrafa(e.garrafa);
    const lugar = junta(
      mueve(boca),
      gira("y", frente),
      gira("z", inclina),
      mueve([-BOCA[0], -BOCA[1], 0])
    );
    revisar(deTrozos("garrafa", garrafa(), lugar), [...fijos, ...bujias, arriba], s);
  }
}

// El aceite viejo cae siempre dentro de la charola, y el nuevo dentro del cuello
for (const s of cuadros(g.VACIADO[0], g.VACIADO[1])) {
  const e = g.estadoMotor(s);
  const chorro = l.delCarter(e.fuerza, e.charola);
  const cae = lugarGota(chorro, caida(chorro));
  const lejos = Math.hypot(cae.x - g.LUGAR_CHAROLA[0], cae.z - g.LUGAR_CHAROLA[2]);
  exigir(
    lejos + chorro.radio < p.radioCharola(l.alturaCharola(e.charola)),
    `el aceite cae fuera de la charola en ${s.toFixed(2)} s`
  );
}
const entra = lugarGota(l.DE_GARRAFA, caida(l.DE_GARRAFA));
const alCentro = Math.hypot(entra.x - m.TAPON_ACEITE[0], entra.z - m.TAPON_ACEITE[2]);
console.log(`El aceite nuevo cae a ${(alCentro * 100).toFixed(0)} mm del centro del cuello`);
exigir(alCentro < 0.3, "el aceite nuevo cae fuera del cuello");

// Todo queda cerrado antes de llenar
const antes = g.estadoMotor(g.LLENADO[0]);
exigir(antes.taponVaciado.gira === 0, "el tapón de abajo sigue abierto al llenar");
exigir(antes.filtroNuevo.gira === 1, "el filtro nuevo sigue flojo al llenar");
exigir(antes.taponAceite.aparta === 1, "el tapón de arriba estorba al llenar");

// ---- Toma 3: filtro de aire ----

const caja = deTrozos("caja del filtro de aire", c.cajaAire());
const panel = deTrozos("panel", c.panel());
for (const s of cuadros(g.TOMAS.aire, g.TOMAS.cabina + 0.6, 2)) {
  const e = g.estadoAire(s);
  const tapa = deTrozos(
    "tapa del filtro de aire",
    c.tapaAire(),
    junta(mueve(c.BISAGRA_AIRE), gira("z", l.ABIERTA * e.abre))
  );
  const sucio = l.lugarSucio(e.sucio);
  const viejo = mover(panel, junta(mueve(sucio.en), gira("z", sucio.inclina)));
  const limpio = mover(panel, mueve(l.lugarLimpio(e.limpio)));
  if (e.abre > 0.02) revisar(tapa, [...fijos, viejo], s);
  revisar(viejo, [...fijos, caja], s);
  if (e.limpio.seVe > 0) {
    revisar(limpio, [...fijos, caja, viejo], s);
    if (e.abre > 0.02) revisar(limpio, [tapa], s);
  }
}

// ---- Toma 5: la bujía sale derecha por su pozo ----

const una = cuerpo("bujía", bujia);
for (const s of cuadros(33, 36, 5)) {
  const e = g.estadoBujia(s);
  const [x, y, z] = m.LUGAR_BUJIA(l.BUJIA.cual);
  const sube = l.BUJIA.rosca * e.gira + l.BUJIA.sube * e.sube;
  const pieza = mover(una, junta(mueve([x, y + sube, z]), gira("y", g.VUELTAS_BUJIA * e.gira)));
  revisar(pieza, [adentro, ...bujias.filter((_, i) => i !== l.BUJIA.cual)], s);
  if (e.sube === 1) revisar(pieza, fijos, s);
}

// ---- Toma 6: aditivos ----

const deAceite = deTrozos("garrafa", [...garrafa()]);
const tapaAceite = deTrozos("tapa", tapaGarrafa(), mueve([BOCA[0], BOCA[1], 0]));
const deAditivo = ADITIVOS.map(({ trozos }, i) => deTrozos(`aditivo ${i + 1}`, trozos()));
for (const s of cuadros(38.5, 41.5, 2)) {
  const { garrafa: en, botes } = l.lugaresAditivos(s);
  const puestos = deAditivo.map((bote, i) => mover(bote, junta(mueve(botes[i]), gira("y", 0.1))));
  const aceite = junta(mueve(en), gira("y", 0.1));
  puestos.forEach((bote, i) =>
    revisar(bote, [mover(deAceite, aceite), mover(tapaAceite, aceite), ...puestos.slice(i + 1)], s)
  );
}

// ---- Toma 7: la mitad izquierda del manual gira sobre el lomo ----

const derecha = deTrozos("hojas de la derecha", p.mitadDerecha());
const izquierda = deTrozos("hojas de la izquierda", p.mitadIzquierda());
for (const s of cuadros(43, 45.2, 2)) {
  const abre = g.estadoManual(s).abre;
  const lugar = junta(
    mueve([0, p.PIVOTE, 0]),
    gira("z", -Math.PI * (1 - abre)),
    mueve([0, -p.PIVOTE, 0])
  );
  // Cerrado descansa justo encima: se compara cuando ya se empezó a abrir
  if (abre > 0.01) revisar(mover(izquierda, lugar), [derecha], s);
}

// ---- Nada brinca ----

const grados = (radianes: number) => (Math.abs(radianes) * 180) / Math.PI;
const LIMITES: [string, number, Punto | readonly [number, number], (s: number) => number][] = [
  [
    "filtro viejo (grados)",
    12.5,
    [5, 19],
    (s) => grados(l.lugarFiltroViejo(g.estadoMotor(s).filtroViejo).giro),
  ],
  [
    "filtro nuevo (grados)",
    12.5,
    [5, 19],
    (s) => grados(l.lugarFiltroNuevo(g.estadoMotor(s).filtroNuevo).giro),
  ],
  // Los tapones tienen dos orejas o seis lados
  [
    "tapón de aceite (grados)",
    65,
    [5, 19.9],
    (s) => grados(g.VUELTAS_TAPON * g.estadoMotor(s).taponAceite.gira),
  ],
  [
    "tapón de vaciado (grados)",
    29,
    [5, 19],
    (s) => grados(g.VUELTAS_TAPON * g.estadoMotor(s).taponVaciado.gira),
  ],
  ["bujía (grados)", 29, [32, 36.5], (s) => grados(g.VUELTAS_BUJIA * g.estadoBujia(s).gira)],
  ["nivel del cárter", 0.05, [5, 19.9], (s) => g.estadoMotor(s).nivel],
  ["cámara (grados)", 0.8, [0, 19.9], (s) => g.estadoMotor(s).vista.azimut],
  ["acercamiento", 0.05, [0, 19.9], (s) => g.estadoMotor(s).vista.zoom],
];
for (const [nombre, limite, [desde, hasta], valor] of LIMITES) {
  let [peor, cuando] = [0, 0];
  let antesDe = valor(desde);
  for (const s of cuadros(desde, hasta).slice(1)) {
    const ahora = valor(s);
    if (Math.abs(ahora - antesDe) > peor) [peor, cuando] = [Math.abs(ahora - antesDe), s];
    antesDe = ahora;
  }
  console.log(`${nombre}: cambia ${peor.toFixed(3)} por cuadro (límite ${limite})`);
  exigir(peor <= limite, `${nombre}: brinca en ${cuando.toFixed(2)} s`);
}
g.TITULOS.forEach(({ renglones, tramo: [desde, hasta] }) =>
  exigir(Math.min(hasta, g.DURACION) - Math.max(desde, 0) >= 3, `"${renglones[0]}" dura muy poco`)
);

const unicas = [...new Set(fallas)];
console.log(unicas.length ? unicas.slice(0, 60).join("\n") : "Todo bien: nada se encima ni brinca");
if (unicas.length) process.exit(1);
