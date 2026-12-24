/**
 * Comprime el video maestro en dos pasadas para que pese poco en la web.
 * Uso: node scripts/comprimir.mjs entrada.mp4 salida.mp4 kbps
 */
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const [entrada, salida, kbps] = process.argv.slice(2);
if (!kbps) throw new Error("Faltan datos: entrada.mp4 salida.mp4 kbps");

const registro = `${salida}.pasada`;
const comunes = [
  ...["-hide_banner", "-loglevel", "error", "-y", "-i", entrada],
  ...["-c:v", "libx264", "-b:v", `${kbps}k`, "-preset", "veryslow", "-tune", "animation"],
  ...["-g", "300", "-pix_fmt", "yuv420p", "-an", "-passlogfile", registro],
  ...["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"],
  ...["-color_range", "tv"],
];
const correr = (...extra) => {
  const { status, error } = spawnSync("ffmpeg", [...comunes, ...extra], { stdio: "inherit" });
  if (status !== 0) throw error ?? new Error(`FFmpeg terminó con el código ${status}`);
};

correr("-pass", "1", "-f", "null", "-");
correr("-pass", "2", "-movflags", "+faststart", salida);
for (const parte of ["-0.log", "-0.log.mbtree"]) rmSync(registro + parte, { force: true });
