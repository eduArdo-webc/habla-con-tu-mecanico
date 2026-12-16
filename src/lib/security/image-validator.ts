export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

// 3 MB: cabe en el límite de 4.5 MB por petición de Vercel ya codificada en base64
export const DEFAULT_MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export function getMaxImageBytes(): number {
  const envVal = Number(process.env.MAX_IMAGE_SIZE_BYTES);
  return Number.isFinite(envVal) && envVal > 0 ? envVal : DEFAULT_MAX_IMAGE_BYTES;
}

export function validateServerBase64Image(
  base64Data: string,
  mimeType: string
): { valid: boolean; error?: string; cleanBase64?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as AllowedImageMimeType)) {
    return {
      valid: false,
      error: "Formato de imagen no permitido. Sube una foto en JPG, PNG o WebP.",
    };
  }

  const invalidImage = {
    valid: false,
    error: "El archivo no es una imagen válida. Sube una foto en JPG, PNG o WebP.",
  };

  // Solo se acepta el prefijo "data:<tipo>;base64," (si viene) y base64 estándar estricto
  const commaIdx = base64Data.indexOf(",");
  if (commaIdx >= 0 && !/^data:image\/[a-z]+;base64$/i.test(base64Data.slice(0, commaIdx))) {
    return invalidImage;
  }
  const cleanBase64 = commaIdx >= 0 ? base64Data.slice(commaIdx + 1) : base64Data;
  if (cleanBase64.length === 0 || cleanBase64.length % 4 !== 0 || !BASE64_RE.test(cleanBase64)) {
    return invalidImage;
  }

  const padding = cleanBase64.endsWith("==") ? 2 : cleanBase64.endsWith("=") ? 1 : 0;
  const realBytes = (cleanBase64.length / 4) * 3 - padding;
  const maxBytes = getMaxImageBytes();

  if (realBytes > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `La imagen es demasiado pesada. El tamaño máximo permitido es ${maxMb} MB.`,
    };
  }

  // El tipo declarado por el navegador se puede falsificar: se comprueba la "firma" real del archivo
  const detected = detectImageType(cleanBase64);
  if (!detected || detected !== mimeType) {
    return invalidImage;
  }

  return { valid: true, cleanBase64 };
}

const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

/** Lee los primeros bytes (firma o "magic bytes") y devuelve el tipo real de imagen. */
function detectImageType(cleanBase64: string): AllowedImageMimeType | null {
  let header: string;
  try {
    header = atob(cleanBase64.slice(0, 24)); // 24 caracteres base64 = 18 bytes
  } catch {
    return null;
  }
  const b = Array.from(header, (c) => c.charCodeAt(0));

  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((v, i) => b[i] === v)) return "image/png";
  if (header.slice(0, 4) === "RIFF" && header.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

/**
 * Valida y comprime/redimensiona en el navegador antes de subir para ahorrar datos móviles y costos de IA.
 */
export async function prepareClientImage(
  file: File
): Promise<{ base64: string; mimeType: AllowedImageMimeType }> {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as AllowedImageMimeType)) {
    throw new Error("Formato no compatible. Usa una foto JPG, PNG o WebP.");
  }

  // Límite duro de entrada en el cliente (10 MB antes de comprimir, 3 MB después)
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("La foto original supera los 10 MB. Toma una foto más ligera o recórtala.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen seleccionada."));
    reader.readAsDataURL(file);
  });

  // Redimensionar en canvas si supera 1600px en su lado mayor
  const compressed = await new Promise<{ base64: string; mimeType: AllowedImageMimeType }>(
    (resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const raw = dataUrl.split(",")[1] ?? "";
          resolve({ base64: raw, mimeType: file.type as AllowedImageMimeType });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outDataUrl = canvas.toDataURL("image/jpeg", 0.84);
        const clean = outDataUrl.split(",")[1] ?? "";
        if (Math.ceil((clean.length * 3) / 4) > DEFAULT_MAX_IMAGE_BYTES) {
          reject(new Error("La imagen sigue superando los 3 MB. Intenta con otra foto."));
          return;
        }
        resolve({ base64: clean, mimeType: "image/jpeg" });
      };
      img.onerror = () => reject(new Error("El archivo seleccionado no es una imagen válida."));
      img.src = dataUrl;
    }
  );

  return compressed;
}
