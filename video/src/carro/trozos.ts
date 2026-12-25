import * as c from "./chasis.ts";
import * as m from "./motor.ts";
import { lista } from "./Pintura.tsx";

// Qué piezas forman cada sistema y con qué pincel se pintan.

/** Motor completo, sin alternador, arranque, filtro de aceite ni bujías. */
export const motor = lista(() => [
  ["cuerpo", m.partesBloque(), m.partesCulata(), m.partesTapaBanda(), m.partesBaseFiltro()],
  ["tapa", m.partesTapa(), m.partesOrejasTapa(), m.partesMultiple()],
  ["detalle", m.partesPoleas(), m.partesVarilla(), [m.geometriaCuello()], m.partesTornillosTapa()],
  ["oscuro", m.partesCarter(), m.partesJunta(), m.partesPozos(), m.partesAgua()],
  ["hule", m.partesCentros(), m.partesFondoAgua(), m.partesRosca(), m.partesTornillosCarter()],
]);
export const bandaMotor = lista(() => [["hule", [m.geometriaBanda()]]]);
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
  ["detalle", m.partesPoleaAlternador()],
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
export const flechas = lista(() => [
  ["detalle", c.partesFlechas()],
  ["oscuro", c.partesFuelles()],
]);
export const enfriamiento = lista(() => [
  ["cuerpo", c.partesTanques()],
  ["detalle", c.partesRadiador()],
  ["tapa", c.partesMangueras()],
  ["oscuro", c.partesVentilador()],
]);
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
export const suspension = lista(() => [
  ["cuerpo", c.partesSuspension()],
  ["detalle", c.partesVastagos()],
  ["tapa", c.partesResortes()],
]);
export const frenos = lista(() => [
  ["detalle", c.partesDiscos(), c.partesCampanas()],
  ["cuerpo", c.partesCalipers()],
  ["oscuro", c.partesPlacas(), c.partesMazas()],
  ["pasta", c.partesPastas()],
]);
export const hules = lista(() => [["hule", c.partesHules()]]);
export const rines = lista(() => [["detalle", c.partesRines()]]);
