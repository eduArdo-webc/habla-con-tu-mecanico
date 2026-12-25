import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from "three";
import { ROTULO, TEXTO } from "../fuentes.ts";

// Las palabras que van sobre las piezas se dibujan en una imagen, así que hay que esperar las letras.
const hayLetras = () =>
  [ROTULO, TEXTO].every((nombre) =>
    [...document.fonts].some((f) => f.family.includes(nombre) && f.status === "loaded")
  );

/** true cuando ya se puede escribir sobre las piezas; antes de eso no se dibuja nada. */
export const useLetras = () => {
  const [listas, ponerListas] = useState(hayLetras);
  const [espera] = useState(() => delayRender("Esperando las letras de las piezas"));
  useEffect(() => {
    if (listas) return continueRender(espera);
    const reloj = setInterval(() => ponerListas(hayLetras()), 15);
    return () => clearInterval(reloj);
  }, [listas, espera]);
  return listas;
};

const CUERPO = 160; // tamaño de la letra en la imagen, en pixeles
const ALTO = 1.5; // alto de la imagen, en letras
const BASE = 1.08; // de la orilla de arriba al renglón

export type Escrita = {
  imagen: CanvasTexture;
  ancho: number;
  alto: number;
  /** Del renglón al centro de la imagen. Todo en letras. */
  centro: number;
};
const hechas = new Map<string, Escrita>();

/** Dibuja una palabra una sola vez y la guarda. */
export const escribir = (texto: string, letra: string): Escrita => {
  const clave = `${letra}|${texto}`;
  const hecha = hechas.get(clave);
  if (hecha) return hecha;
  const lienzo = document.createElement("canvas");
  const pluma = lienzo.getContext("2d")!;
  const fuente = `${letra === TEXTO ? 700 : 400} ${CUERPO}px "${letra}"`;
  pluma.font = fuente;
  const ancho = pluma.measureText(texto).width / CUERPO + 0.2;
  lienzo.width = Math.ceil(ancho * CUERPO);
  lienzo.height = Math.ceil(ALTO * CUERPO);
  pluma.fillStyle = "#000";
  pluma.fillRect(0, 0, lienzo.width, lienzo.height);
  pluma.font = fuente;
  pluma.fillStyle = "#FFF";
  pluma.textAlign = "center";
  pluma.fillText(texto, lienzo.width / 2, BASE * CUERPO);
  const imagen = new CanvasTexture(lienzo);
  imagen.minFilter = LinearMipmapLinearFilter;
  imagen.magFilter = LinearFilter;
  imagen.anisotropy = 8;
  const nueva = { imagen, ancho, alto: ALTO, centro: BASE - ALTO / 2 };
  hechas.set(clave, nueva);
  return nueva;
};
