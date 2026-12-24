import { Composition } from "remotion";
import { PruebaFrenos } from "./PruebaFrenos.tsx";
import { ALTO, ANCHO } from "./tema.ts";

export const Raiz: React.FC = () => (
  <Composition
    id="PruebaFrenos"
    component={PruebaFrenos}
    width={ANCHO}
    height={ALTO}
    fps={30}
    durationInFrames={150}
  />
);
