import asap from "@fontsource-variable/asap/files/asap-latin-wght-normal.woff2";
import lilita from "@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2";
import { cancelRender, continueRender, delayRender } from "remotion";

export const ROTULO = "Lilita One";
export const TEXTO = "Asap";

// El render espera a que las letras estén listas; si alguna falla, se detiene.
const espera = delayRender("Cargando las letras");
Promise.all([
  new FontFace(ROTULO, `url(${lilita})`).load(),
  new FontFace(TEXTO, `url(${asap})`, { weight: "100 900" }).load(),
])
  .then((letras) => {
    letras.forEach((letra) => document.fonts.add(letra));
    continueRender(espera);
  })
  .catch(cancelRender);
