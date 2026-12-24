"use client";

import { useRef, useState } from "react";
import { Camera, CircleAlert, CircleCheck, FileSearch, Lock, X } from "lucide-react";
import { prepareClientImage } from "@/lib/security/image-validator";
import type { QuoteReviewInput } from "@/types/reviewer";
import { Rueda } from "@/components/ui/Rueda";

const ETIQUETA = "block text-cuerpo font-bold leading-snug";
const CAMPO =
  "mt-1.5 w-full rounded-campo border-[1.5px] border-borde-fuerte bg-superficie px-3 py-2.5 text-cuerpo leading-snug text-tinta transition-colors duration-200 placeholder:text-tinta-suave hover:border-principal focus:border-principal";

interface QuoteFormProps {
  loading: boolean;
  onSubmit: (input: QuoteReviewInput) => Promise<void>;
}

export function QuoteForm({ loading, onSubmit }: QuoteFormProps) {
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [quoteText, setQuoteText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{
    base64: string;
    mimeType: string;
    fileName: string;
  } | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageError(null);
    setCompressing(true);
    try {
      const prepared = await prepareClientImage(file);
      setImagePayload({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        fileName: file.name,
      });
      setImagePreview(`data:${prepared.mimeType};base64,${prepared.base64}`);
    } catch (err) {
      setImagePayload(null);
      setImagePreview(null);
      setImageError(
        err instanceof Error ? err.message : "No se pudo procesar la foto seleccionada."
      );
    } finally {
      setCompressing(false);
    }
  }

  function clearImage() {
    setImagePayload(null);
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function loadSampleExplorer() {
    setBrand("Ford");
    setModel("Explorer Limited");
    setYear("2016");
    setQuoteText("Balatas delanteras, Ford Explorer 2016 Limited, $1,600");
    clearImage();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || compressing) return;

    await onSubmit({
      brand,
      model,
      year,
      quoteText,
      imageBase64: imagePayload?.base64,
      imageMimeType: imagePayload?.mimeType,
    });
  }

  const canSubmit = Boolean(quoteText.trim() || imagePayload) && !loading && !compressing;

  return (
    <form
      onSubmit={handleSubmit}
      className="-mx-4 space-y-6 bg-superficie px-4 py-6 md:mx-0 md:rounded-panel md:border md:border-borde md:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-seccion text-principal-fuerte md:text-seccion-ancha">
          1. Datos de tu carro y cotización
        </h2>
        <button type="button" onClick={loadSampleExplorer} className="btn-discreto -mx-3.5">
          Probar con ejemplo (Explorer 2016)
        </button>
      </div>

      {/* Datos del carro */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_8rem]">
        <div>
          <label htmlFor="car-brand" className={ETIQUETA}>
            Marca del carro
          </label>
          <input
            id="car-brand"
            type="text"
            maxLength={60}
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Ej. Nissan, Ford, VW"
            className={`min-h-[48px] ${CAMPO}`}
          />
        </div>

        <div>
          <label htmlFor="car-model" className={ETIQUETA}>
            Modelo / versión
          </label>
          <input
            id="car-model"
            type="text"
            maxLength={80}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="Ej. Versa, Explorer Limited"
            className={`min-h-[48px] ${CAMPO}`}
          />
        </div>

        <div>
          <label htmlFor="car-year" className={ETIQUETA}>
            Año
          </label>
          <input
            id="car-year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="Ej. 2016"
            className={`min-h-[48px] ${CAMPO}`}
          />
        </div>
      </div>

      {/* Texto de la cotización */}
      <div>
        <label htmlFor="quote-text" className={ETIQUETA}>
          Escribe lo que te cotizaron (o pega el mensaje de WhatsApp del mecánico)
        </label>
        <textarea
          id="quote-text"
          rows={4}
          maxLength={3500}
          value={quoteText}
          onChange={(e) => setQuoteText(e.target.value)}
          placeholder="Ejemplo: Balatas delanteras $1,600, o pega aquí la lista de refacciones y mano de obra..."
          className={`block placeholder-shown:min-h-[calc(7.09rem+2px)] placeholder-shown:[field-sizing:content] ${CAMPO}`}
        />
      </div>

      {/* Subida de foto opcional o alternativa */}
      <div>
        <span className={ETIQUETA}>
          O sube una foto de la hoja / nota de cotización (JPG, PNG o WebP · máx. 3 MB)
        </span>
        <p className="mt-2 flex items-start gap-2 text-apoyo">
          <Lock className="h-5 w-5 shrink-0 text-principal" aria-hidden="true" />
          <span className="min-w-0">
            Antes de subirla, tapa o recorta tu nombre, teléfono, dirección y placas: la foto se
            analiza con la IA de Google.
          </span>
        </p>

        {/* Está oculto, pero es quien recibe el foco: el contorno se dibuja en lo que le sigue */}
        <input
          ref={fileInputRef}
          id="quote-photo-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFileChange(e)}
          aria-label={imagePreview ? "Cambiar foto de la cotización" : undefined}
          aria-describedby={imageError ? "quote-photo-error" : undefined}
          className="peer sr-only scroll-mb-32"
        />

        {!imagePreview ? (
          <div className="mt-3 rounded-control peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-principal md:w-fit">
            <label
              htmlFor="quote-photo-input"
              className={`btn-secundario w-full cursor-pointer gap-[8px] px-[12px] md:px-5 ${
                imageError ? "border-peligro" : ""
              }`}
            >
              <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
              Elegir foto o tomar con cámara
            </label>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-control border-[1.5px] border-bien-borde bg-bien-suave p-3 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-principal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="Vista previa de tu cotización"
              className="h-[64px] w-[64px] shrink-0 rounded-etiqueta border border-borde object-cover"
            />
            <div className="min-w-0 flex-1 basis-28">
              <p className="font-bold leading-snug [overflow-wrap:anywhere]">
                {imagePayload?.fileName}
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-apoyo text-bien-fuerte">
                <CircleCheck className="h-5 w-5 shrink-0 text-bien" aria-hidden="true" />
                <span className="min-w-0">Foto lista y optimizada para análisis</span>
              </p>
            </div>
            <button
              type="button"
              onClick={clearImage}
              aria-label="Quitar foto"
              className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-campo border-[1.5px] border-borde-fuerte bg-superficie text-tinta transition-colors duration-200 hover:border-principal hover:bg-suave active:bg-suave"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {compressing && (
          <p role="status" className="mt-3 flex items-center gap-2 text-apoyo">
            <Rueda className="h-6 w-6 text-principal-fuerte" />
            Optimizando imagen...
          </p>
        )}

        {imageError && (
          <p
            id="quote-photo-error"
            role="alert"
            className="mt-2 flex items-start gap-2 text-apoyo font-semibold text-peligro-fuerte"
          >
            <CircleAlert className="h-5 w-5 shrink-0 text-peligro" aria-hidden="true" />
            <span className="min-w-0">{imageError}</span>
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-busy={loading}
        className="btn-principal w-full gap-[8px] px-[12px] md:w-auto md:px-5"
      >
        {loading ? (
          <>
            <Rueda className="h-6 w-6" />
            Analizando cotización concepto por concepto...
          </>
        ) : (
          <>
            <FileSearch className="h-5 w-5 shrink-0" aria-hidden="true" />
            Revisar cotización ahora
          </>
        )}
      </button>
    </form>
  );
}
