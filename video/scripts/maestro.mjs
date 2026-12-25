/**
 * Dibuja un video completo con buena calidad. Uso: pnpm maestro [id] [salida]
 * Por ejemplo: pnpm maestro VideoPartes salida/partes-maestro.mp4 (sin datos, el de frenos).
 *
 * Es el modo rápido: unos 2 minutos en vez de media hora. `remotion render` deja que Chrome
 * use la tarjeta gráfica integrada; aquí se le pide la potente y se dibujan 6 cuadros a la vez.
 * Remotion no tiene una opción para eso, por eso se agrega al momento de abrir Chrome.
 */
import childProcess from "node:child_process";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [id = "VideoFrenos", salida = "salida/frenos-maestro.mp4"] = process.argv.slice(2);
process.chdir(fileURLToPath(new URL("..", import.meta.url)));

const abrir = childProcess.spawn;
childProcess.spawn = (programa, argumentos, opciones) => {
  const esChrome = /headless/.test(programa);
  const todos = esChrome ? ["--force_high_performance_gpu", ...argumentos] : argumentos;
  return abrir(programa, todos, opciones);
};

// Estas dos partes vienen dentro de Remotion: pnpm las guarda en su propia carpeta
const guardados = `${process.cwd()}/node_modules/.pnpm`;
const traer = (nombre) => {
  const carpeta = readdirSync(guardados).find((c) => c.startsWith(`@remotion+${nombre}@`));
  if (!carpeta) throw new Error(`Falta @remotion/${nombre}: corre pnpm install`);
  return createRequire(`${guardados}/${carpeta}/node_modules/`)(`@remotion/${nombre}`);
};
const { bundle } = traer("bundler");
const { openBrowser, renderMedia, selectComposition } = traer("renderer");

const serveUrl = await bundle({ entryPoint: `${process.cwd()}/src/index.ts` });
const chromiumOptions = { gl: "angle" };
const puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
const comunes = { serveUrl, chromiumOptions, puppeteerInstance, onBrowserLog: () => {} };
const composition = await selectComposition({ ...comunes, id });

let decena = 0;
await renderMedia({
  ...comunes,
  composition,
  outputLocation: salida,
  codec: "h264",
  crf: 10,
  imageFormat: "png",
  colorSpace: "bt709",
  muted: true,
  overwrite: true,
  concurrency: 6,
  onProgress: ({ progress }) => {
    if (progress * 10 < decena + 1) return;
    decena = Math.floor(progress * 10);
    console.log(`${decena * 10} %`);
  },
});
await puppeteerInstance.close({ silent: true });
process.exit(0);
