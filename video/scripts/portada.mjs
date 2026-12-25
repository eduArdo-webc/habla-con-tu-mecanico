/**
 * Dibuja la portada de una lección. Uso: pnpm portada [leccion] [calidad]
 * Por ejemplo: pnpm portada partes 88. La imagen se llama PortadaPartes en Remotion; la de frenos, Portada.
 */
import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const [leccion = "frenos", calidad = "90"] = process.argv.slice(2);
const id = leccion === "frenos" ? "" : leccion[0].toUpperCase() + leccion.slice(1);
const salida = `../public/lecciones/${leccion}/portada.jpg`;

const { status } = spawnSync(
  process.execPath,
  [
    ...["node_modules/@remotion/cli/remotion-cli.js", "still", `Portada${id}`, salida],
    ...["--image-format=jpeg", `--jpeg-quality=${calidad}`],
  ],
  { stdio: "inherit" }
);
if (status !== 0) process.exit(1);
console.log(`${statSync(salida).size} bytes`);
