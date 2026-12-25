import * as c from "./chasis.ts";
import * as m from "./motor.ts";
import { lista } from "./Pintura.tsx";

// Qué piezas forman cada sistema y con qué pincel se pintan.

/** Motor completo, sin poleas, alternador, arranque, filtro de aceite ni bujías. */
export const motor = lista(() => [
  ["cuerpo", m.partesBloque(), m.partesCulata(), m.partesTapaBanda(), m.partesBaseFiltro()],
  ["tapa", m.partesTapa(), m.partesOrejasTapa(), m.partesMultiple()],
  ["detalle", m.partesVarilla(), [m.geometriaCuello()], m.partesTornillosTapa()],
  ["oscuro", m.partesCarter(), m.partesJunta(), m.partesPozos(), m.partesAgua()],
  ["hule", m.partesFondoAgua(), m.partesRosca(), m.partesTornillosCarter()],
]);
const polea = (nombre: m.NombrePolea) =>
  lista(() => [
    ["detalle", m.partesPolea(nombre)],
    ["hule", m.partesCentro(nombre)],
  ]);
/** Cada una con su centro en el origen, para que gire. */
export const poleas = {
  ciguenal: polea("ciguenal"),
  bomba: polea("bomba"),
  alternador: polea("alternador"),
};
export const bandaMotor = lista(() => [["hule", [m.geometriaBanda()]]]);
export const marcaBanda = lista(() => [["detalle", [m.geometriaMarcaBanda()]]]);
export const aire = lista(() => [
  ["cuerpo", m.partesCajaAire()],
  ["tapa", m.partesTapaAire()],
  ["oscuro", m.partesDucto()],
]);
export const taponAceite = lista(() => [["hule", m.partesTaponAceite()]]);
export const taponVaciado = lista(() => [["detalle", m.partesTaponVaciado()]]);
export const bujia = lista(() => [
  ["cuerpo", m.partesPorcelana()],
  ["oscuro", m.partesMetalBujia()],
]);
export const filtroAceite = lista(() => [
  ["cuerpo", m.partesBote()],
  ["tapa", m.partesFranja()],
  ["hule", m.partesEmpaque()],
]);
export const alternador = lista(() => [
  ["cuerpo", m.partesAlternador()],
  ["oscuro", m.partesEmbobinado()],
]);
export const arranque = lista(() => [
  ["cuerpo", m.partesArranque()],
  ["detalle", m.partesTapasArranque()],
]);
export const cajaVelocidades = lista(() => [
  ["cuerpo", m.partesCaja()],
  ["detalle", m.partesTornillosCaja(), m.partesSelector()],
]);
const flecha = (cual: keyof typeof c.FLECHAS) =>
  lista(() => [
    ["detalle", c.partesFlecha(cual)],
    ["oscuro", c.partesFuelles(cual)],
  ]);
export const flechas = { larga: flecha("larga"), corta: flecha("corta") };
export const enfriamiento = lista(() => [
  ["cuerpo", c.partesTanques()],
  ["detalle", c.partesRadiador()],
  ["tapa", c.partesMangueras()],
  ["oscuro", c.partesAroVentilador()],
]);
/** Bocas del motor donde entra cada manguera. */
export const bocasAgua = lista(() => [["cuerpo", m.partesAgua()]]);
export const aspas = lista(() => [["oscuro", c.partesAspas()]]);
export const bateria = lista(() => [
  ["cuerpo", c.partesBateria()],
  ["tapa", c.partesTapaBateria()],
  ["detalle", c.partesBornes()],
]);
export const cables = lista(() => [
  ["tapa", c.partesCables()],
  ["cuerpo", c.partesFocos()],
  ["detalle", c.partesBombillas()],
]);
export const cableArranque = lista(() => [["tapa", c.partesCableArranque()]]);
// Un solo lado del carro: el otro es su reflejo

export const suspension = lista(() => [
  ["cuerpo", c.partesSuspension()],
  ["detalle", c.partesVastagos()],
  ["tapa", c.partesResorteAtras()],
]);
export const nudo = lista(() => [["cuerpo", c.partesNudo()]]);
export const horquilla = lista(() => [["cuerpo", c.partesHorquilla()]]);
export const barraDireccion = lista(() => [["detalle", c.partesBarraDireccion()]]);
export const resorte = lista(() => [["tapa", c.partesResorte()]]);
/** Lo que gira con la llanta y lo que se queda fijo en el nudo. */
export const discos = lista(() => [
  ["detalle", c.partesDiscos()],
  ["oscuro", c.partesMazas()],
]);
export const calipers = lista(() => [
  ["cuerpo", c.partesCalipers()],
  ["oscuro", c.partesPlacas()],
  ["pasta", c.partesPastas()],
]);
export const hules = lista(() => [["hule", c.partesHules()]]);
export const rines = lista(() => [["detalle", c.partesRines()]]);
