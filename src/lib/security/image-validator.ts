export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const DEFAULT_MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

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

  const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;
  const approxBytes = Math.ceil((cleanBase64.length * 3) / 4);
  const maxBytes = getMaxImageBytes();

  if (approxBytes > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      error: `La imagen es demasiado pesada. El tamaño máximo permitido es ${maxMb} MB.`,
    };
  }

  return { valid: true, cleanBase64 };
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

  // Límite duro de entrada en el cliente (10 MB antes de comprimir, 4 MB después)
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
          reject(new Error("La imagen sigue superando los 4 MB. Intenta con otra foto."));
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
