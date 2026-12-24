import { Config } from "@remotion/cli/config";

Config.setEntryPoint("src/index.ts");
// Three.js necesita la tarjeta gráfica; "angle" es la opción que recomienda Remotion en Windows.
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("png");
// Sin esto, los navegadores muestran los colores un poco distintos a los de la web.
Config.setColorSpace("bt709");
Config.setMuted(true);
Config.setOverwriteOutput(true);
