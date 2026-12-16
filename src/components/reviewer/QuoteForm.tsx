"use client";

import { useRef, useState } from "react";
import { Camera, Upload, X, Loader2, FileSearch, Sparkles } from "lucide-react";
import { prepareClientImage } from "@/lib/security/image-validator";
import type { QuoteReviewInput } from "@/types/reviewer";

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
      className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">1. Datos de tu carro y cotización</h2>
        <button
          type="button"
          onClick={loadSampleExplorer}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Probar con ejemplo (Explorer 2016)
        </button>
      </div>

      {/* Datos del carro */}
      <div className="grid gap-3.5 sm:grid-cols-3">
        <div>
          <label htmlFor="car-brand" className="block text-xs font-bold text-slate-700 sm:text-sm">
            Marca del carro
          </label>
          <input
            id="car-brand"
            type="text"
            maxLength={60}
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="Ej. Nissan, Ford, VW"
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="car-model" className="block text-xs font-bold text-slate-700 sm:text-sm">
            Modelo / versión
          </label>
          <input
            id="car-model"
            type="text"
            maxLength={80}
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="Ej. Versa, Explorer Limited"
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>

        <div>
          <label htmlFor="car-year" className="block text-xs font-bold text-slate-700 sm:text-sm">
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
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Texto de la cotización */}
      <div>
        <label htmlFor="quote-text" className="block text-xs font-bold text-slate-700 sm:text-sm">
          Escribe lo que te cotizaron (o pega el mensaje de WhatsApp del mecánico)
        </label>
        <textarea
          id="quote-text"
          rows={4}
          maxLength={3500}
          value={quoteText}
          onChange={(e) => setQuoteText(e.target.value)}
          placeholder="Ejemplo: Balatas delanteras $1,600, o pega aquí la lista de refacciones y mano de obra..."
          className="mt-1.5 w-full rounded-2xl border border-slate-300 p-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
        />
      </div>

      {/* Subida de foto opcional o alternativa */}
      <div>
        <span className="block text-xs font-bold text-slate-700 sm:text-sm">
          O sube una foto de la hoja / nota de cotización (JPG, PNG o WebP · máx. 3 MB)
        </span>
        <p className="mt-1 text-xs text-slate-500">
          🔒 Antes de subirla, tapa o recorta tu nombre, teléfono, dirección y placas: la foto se
          analiza con la IA de Google.
        </p>

        <input
          ref={fileInputRef}
          id="quote-photo-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleFileChange(e)}
          className="sr-only"
        />

        {!imagePreview ? (
          <div className="mt-2 flex flex-wrap gap-3">
            <label
              htmlFor="quote-photo-input"
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:bg-blue-50/50"
            >
              <Upload className="h-4 w-4 text-blue-700" aria-hidden="true" />
              Elegir foto o tomar con cámara
              <Camera className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </label>
          </div>
        ) : (
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
            <div className="flex items-center gap-3 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Vista previa de tu cotización"
                className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {imagePayload?.fileName}
                </p>
                <p className="text-xs text-emerald-800">Foto lista y optimizada para análisis</p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearImage}
              aria-label="Quitar foto"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {compressing && (
          <p className="mt-2 flex items-center gap-2 text-xs font-medium text-blue-700">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Optimizando imagen...
          </p>
        )}

        {imageError && (
          <p role="alert" className="mt-2 text-xs font-semibold text-red-700 sm:text-sm">
            {imageError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            Analizando cotización concepto por concepto...
          </>
        ) : (
          <>
            <FileSearch className="h-5 w-5" aria-hidden="true" />
            Revisar cotización ahora
          </>
        )}
      </button>
    </form>
  );
}
