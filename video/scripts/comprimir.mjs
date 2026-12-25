/**
 * Comprime el video maestro en dos pasadas para que pese poco en la web.
 * El archivo final se cambia de un solo golpe, y solo si el nuevo cabe en el límite de peso.
 * Uso: node scripts/comprimir.mjs entrada.mp4 salida.mp4 kbps
 */
import { spawnSync } from "node:child_process";
import { renameSync, rmSync, statSync } from "node:fs";
import { TOMAS } from "../src/guion.ts";

const [entrada, salida, kbps] = process.argv.slice(2);
if (!kbps) throw new Error("Faltan datos: entrada.mp4 salida.mp4 kbps");

// Los cuadros completos van en los cambios de toma: en una imagen quieta se notaría un brinquito
const completos = [6.9, 13.1, 21.9, ...Object.values(TOMAS).map(({ entra }) => entra[0])];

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
