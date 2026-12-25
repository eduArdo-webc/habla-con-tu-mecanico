import type { Trazo } from "./trazos.ts";

// Dibujos propios, hechos según el significado normal de cada testigo. No salen de ningún archivo ajeno.

/** Termómetro metido en olas. */
export const TEMPERATURA: Trazo[] = [
  { d: "M50 11V56", grueso: 13 },
  { d: "M50 48a14.5 14.5 0 1 0 .01 0Z" },
  { d: "M50 11H68M50 26H68M50 41H68", grueso: 7.5 },
  { d: "M5 65q7 -8 14 0t14 0M67 65q7 -8 14 0t14 0", grueso: 7.5 },
  { d: "M8 89q7 -8 14 0t14 0t14 0t14 0t14 0t14 0", grueso: 7.5 },
];

/** Aceitera con su gota. */
export const ACEITE: Trazo[] = [
  { d: "M25 43H61L70 50L91 34L95 40L69 74H25Z" },
  { d: "M25 43H61L70 50L91 34L95 40L69 74H25Z", grueso: 5 },
  { d: "M24 48L7 41V54L24 63", grueso: 6.5 },
  { d: "M43 42V31M32 29H54", grueso: 7.5 },
  { d: "M92 53C96 60 98.5 63 98.5 67A6.5 6.5 0 0 1 85.5 67C85.5 63 88 60 92 53Z" },
];

/** Silueta de un motor. */
export const MOTOR: Trazo[] = [
  { d: "M29 32H59L69 43H77V51H84V43H93V79H84V70H77L67 82H40L30 72H20V43H29Z", grueso: 7.5 },
  { d: "M45 31V19M32 18H58M20 57H8M7 43V71", grueso: 7.5 },
];

/** Signo de admiración en un círculo, con un arco de cada lado. */
export const FRENO: Trazo[] = [
  { d: "M50 22a28 28 0 1 0 .01 0Z", grueso: 7.5 },
  { d: "M50 35V53", grueso: 9.5 },
  { d: "M50 60.5a5.5 5.5 0 1 0 .01 0Z" },
  { d: "M18 18A45 45 0 0 0 18 82M82 18A45 45 0 0 1 82 82", grueso: 7.5 },
];

/** Faro con sus rayos parejos. */
export const LUCES_ALTAS: Trazo[] = [
  { d: "M55 20C102 20 102 80 55 80C46 62 46 38 55 20Z", grueso: 8 },
  { d: "M7 23H38M7 41H34M7 59H34M7 77H38", grueso: 8 },
];

/** Flecha de la direccional, hacia la derecha. */
export const DIRECCIONAL: Trazo[] = [{ d: "M8 36H48V12L94 50L48 88V64H8Z" }];

/** Carro visto de lado. */
export const CARRO: Trazo[] = [
  {
    d: "M5 62V48Q5 43 11 42L24 40L36 25Q38 23 41 23H64Q67 23 69 25L81 40L90 42Q96 43 96 49V62Q96 65 93 65H8Q5 65 5 62ZM35 39H50V30H42ZM56 39H72L65 30H56Z",
  },
  { d: "M26 54a11 11 0 1 0 .01 0ZM75 54a11 11 0 1 0 .01 0Z" },
];

/** Llave de taller. */
export const LLAVE: Trazo[] = [
  {
    d: "M9 27L25 43L41 38L46 22L30 6A26 26 0 0 1 61 40L92 71A14 14 0 0 1 72 91L41 60A26 26 0 0 1 9 27Z",
  },
];

/** Signo de por ciento: los impuestos. */
export const PORCENTAJE: Trazo[] = [
  { d: "M76 18L24 82", grueso: 11 },
  { d: "M27 17a13 13 0 1 0 .01 0ZM73 57a13 13 0 1 0 .01 0Z", grueso: 10 },
];

/** Hoja de calendario. */
export const CALENDARIO: Trazo[] = [
  { d: "M14 22H86V86H14Z", grueso: 9 },
  { d: "M14 22H86V42H14Z" },
  { d: "M32 10V24M68 10V24", grueso: 9 },
  { d: "M35 62L46 73L66 53", grueso: 9 },
];
