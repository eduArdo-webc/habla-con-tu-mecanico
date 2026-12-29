"use client";

import { useRef, useState } from "react";
import { Camera, CircleAlert, CircleCheck, FileSearch, Pencil, X } from "lucide-react";
import { prepareClientImage } from "@/lib/security/image-validator";
import type { QuoteReviewInput } from "@/types/reviewer";
import { Rueda } from "@/components/ui/Rueda";

const ETIQUETA = "block text-cuerpo font-bold leading-snug";
const CAMPO =
  "mt-1.5 w-full rounded-campo border-[1.5px] border-borde-fuerte bg-superficie px-3 py-2.5 text-cuerpo leading-snug text-tinta transition-colors duration-200 placeholder:text-tinta-suave hover:border-principal focus:border-principal";

const TITULO = "mb-3 text-seccion text-principal-fuerte md:text-seccion-ancha";
const NOMBRE_VIA = "flex items-center gap-2 text-subtitulo font-bold text-principal-fuerte";

/** Una hoja con los datos personales tapados. El texto de al lado dice lo mismo. */
function DibujoHojaTapada() {
  return (
    <svg viewBox="0 0 76 92" className="h-auto w-[64px] shrink-0" aria-hidden="true" fill="none">
      <path
        className="fill-superficie stroke-principal-fuerte"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
        d="M6 5h46l18 18v64H6Z"
      />
      <path className="stroke-principal-fuerte" strokeWidth="10" d="M18 27h28M18 41h38" />
      <path
        className="stroke-borde-fuerte"
        strokeWidth="4"
        strokeLinecap="round"
        d="M18 58h38M18 70h26"
      />
    </svg>
  );
}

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
    <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)] gap-7">
      <div>
        <h2 className={TITULO}>Tu carro</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_8rem]">
          <div>
            <label htmlFor="car-brand" className={ETIQUETA}>
              Marca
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
              Modelo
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
      </div>

      <div>
        <h2 className={TITULO}>Tu cotización</h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          {/* El campo llena la tarjeta: el borde y el foco se dibujan en ella */}
          <div className="flex min-w-0 flex-col rounded-panel border-[1.5px] border-borde-fuerte bg-superficie transition-colors duration-200 focus-within:border-principal focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-principal hover:border-principal">
            <label htmlFor="quote-text" className={`px-4 pb-2.5 pt-4 ${NOMBRE_VIA}`}>
              <Pencil className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                Escríbela<span className="sr-only">: lo que te cotizaron</span>
              </span>
            </label>
            <textarea
              id="quote-text"
              rows={4}
              maxLength={3500}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Ej. Balatas delanteras $1,600. También puedes pegar el mensaje de WhatsApp."
              className="block min-h-[7.525rem] w-full flex-auto rounded-b-panel bg-transparent px-4 pb-4 text-cuerpo leading-[1.45] text-tinta placeholder:text-tinta-suave placeholder-shown:[field-sizing:content] focus-visible:outline-none"
            />
          </div>

          <div className="relative flex min-w-0 flex-col gap-2.5 rounded-panel border-[1.5px] border-principal bg-suave p-4">
            <p className={NOMBRE_VIA}>
              <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">O tómale foto</span>
            </p>
            <div className="flex items-center gap-3.5">
              <DibujoHojaTapada />
              <p className="min-w-0 text-apoyo leading-[1.35]">
                Antes, tapa tu nombre, teléfono, dirección y placas. La foto la analiza la IA de
                Google.
              </p>
            </div>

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
              <div className="rounded-control peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-principal">
                <label
                  htmlFor="quote-photo-input"
                  className={`btn-secundario w-full cursor-pointer px-[12px] ${
                    imageError ? "border-peligro" : ""
                  }`}
                >
                  Elegir foto
                </label>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 rounded-control border-[1.5px] border-bien-borde bg-bien-suave p-3 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-principal">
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
                    <span className="min-w-0">Foto lista</span>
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
              <p role="status" className="flex items-center gap-2 text-apoyo">
                <Rueda className="h-6 w-6 text-principal-fuerte" />
                Optimizando imagen...
              </p>
            )}

            {imageError && (
              <p
                id="quote-photo-error"
                role="alert"
                className="flex items-start gap-2 text-apoyo font-semibold text-peligro-fuerte"
              >
                <CircleAlert className="h-5 w-5 shrink-0 text-peligro" aria-hidden="true" />
                <span className="min-w-0">{imageError}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-busy={loading}
        className="btn-principal gap-[8px] justify-self-start px-[16px] md:px-5"
      >
        {loading ? (
          <>
            <Rueda className="h-6 w-6" />
            Analizando cotización concepto por concepto...
          </>
        ) : (
          <>
            <FileSearch className="h-5 w-5 shrink-0" aria-hidden="true" />
            Revisar cotización
          </>
        )}
      </button>
    </form>
  );
}
