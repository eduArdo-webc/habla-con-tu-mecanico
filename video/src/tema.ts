// Colores tomados de src/app/globals.css de la web.
export const COLOR = {
  fondo: "#F0E3F2", // --suave
  principal: "#2D1C7B",
  principalFuerte: "#1A0F52",
  acento: "#F5A8CC", // solo para la pasta de la balata
  cal: "#FCF7F9", // --fondo
  blanco: "#FFFFFF",
  apagado: "#D4C5D8",
  bordeFuerte: "#836D8A",
  // Mezclas de "principal" con blanco: la cara del corte y el líquido
  corte: "#B0A2E2",
  liquido: "#6048C4",
  // Mezclas de "cal" y "apagado", para distinguir el disco de su campana y del pistón
  campana: "#EFE6EF",
  piston: "#E6DBE8",
} as const;

export const ANCHO = 1080;
export const ALTO = 1350;
