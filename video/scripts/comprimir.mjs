/**
 * Comprime el video maestro de una lección en dos pasadas para que pese poco en la web.
 * El archivo final se cambia de un solo golpe, y solo si el nuevo cabe en el límite de peso.
 * Uso: pnpm comprimir [leccion] [kbps]. Por ejemplo: pnpm comprimir partes 420
 * Lee salida/<leccion>-maestro.mp4 y escribe public/lecciones/<leccion>/<leccion>.mp4
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const [leccion = "frenos", kbps = "448"] = process.argv.slice(2);
const entrada = `salida/${leccion}-maestro.mp4`;
const carpeta = `../public/lecciones/${leccion}`;
const salida = `${carpeta}/${leccion}.mp4`;
mkdirSync(carpeta, { recursive: true });

// Los cuadros completos van en los cambios de toma: en una imagen quieta se notaría un brinquito
// Cada lección los da en su guion como COMPLETOS: una lista de segundos.
const { COMPLETOS: completos } = await import(
  leccion === "frenos" ? "../src/guion.ts" : `../src/${leccion}/guion.ts`
);

const LIMITE = 2_950_000; // bytes
const nuevo = `${entrada}.comprimido.mp4`;
const registro = `${entrada}.pasada`;
const comunes = [
  ...["-hide_banner", "-loglevel", "error", "-y", "-i", entrada],
  ...["-c:v", "libx264", "-b:v", `${kbps}k`, "-preset", "veryslow", "-tune", "animation"],
  ...["-g", "600", "-force_key_frames", completos.join()],
  // Nivel 4.0: lo pueden mostrar también los celulares viejos
  ...["-level", "4.0", "-pix_fmt", "yuv420p", "-an", "-passlogfile", registro],
  ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"],
  ...["-color_range", "tv"],
];
const correr = (...extra) => {
  const { status, error } = spawnSync("ffmpeg", [...comunes, ...extra], { stdio: "inherit" });
  if (status !== 0) throw error ?? new Error(`FFmpeg terminó con el código ${status}`);
};

correr("-pass", "1", "-f", "null", "-");
correr("-pass", "2", "-movflags", "+faststart", nuevo);
for (const parte of ["-0.log", "-0.log.mbtree"]) rmSync(registro + parte, { force: true });

const { size } = statSync(nuevo);
console.log(`${size} bytes`);
if (size > LIMITE) throw new Error(`Pesa más de ${LIMITE} bytes: usa menos kbps`);
renameSync(nuevo, salida);
