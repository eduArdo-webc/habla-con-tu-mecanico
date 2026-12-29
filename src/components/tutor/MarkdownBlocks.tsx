import React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  CircleHelp,
  ClipboardList,
  FileText,
  Flag,
  MessageCircleQuestion,
} from "lucide-react";
import { Pliegue } from "@/components/ui/Pliegue";

const SUBTITULO = "text-subtitulo font-bold text-principal-fuerte";

/** Renglón corto todo en negritas, como "📋 **Tu cotización:**": la IA lo usa de subtítulo. */
const RENGLON_EN_NEGRITAS = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?\*\*[^*]{1,60}\*\*:?$/u;
const RENGLON_CON_GATOS = /^#{1,4}\s+/;
const VINETA = /^[-*•]\s+(.*)$/;

/** Recibe el renglón sin espacios a los lados. Los numerados, como "1. **Título**", no cuentan. */
function esSubtitulo(renglon: string): boolean {
  return RENGLON_CON_GATOS.test(renglon) || RENGLON_EN_NEGRITAS.test(renglon);
}

function separaRenglones(content: string): string[] {
  return content.replace(/\r\n/g, "\n").split("\n");
}

/** "**negritas**", que pueden llevar cursivas dentro. */
const NEGRITAS = /(\*\*(?:[^*]|\*[^*]+\*)+\*\*)/;

/** "*cursivas*". No cuentan "2 * 3 * 4" ni un asterisco de nota, como "$800*". */
const CURSIVAS = /\*(?=[\p{L}\p{N}¿¡("“«$])([^*]*[^\s*])\*(?![\p{L}\p{N}*])/u;

/** Para textos que se muestran sin formato, como los títulos. */
export function quitaAsteriscos(texto: string): string {
  return texto.replaceAll("**", "").replace(new RegExp(CURSIVAS, "gu"), "$1");
}

function renderCursivas(text: string): React.ReactNode[] {
  // Con un grupo en la expresión, split deja las cursivas en los lugares impares
  return text
    .split(CURSIVAS)
    .map((part, idx) =>
      idx % 2 === 1 ? (
        <em key={idx}>{part}</em>
      ) : (
        <React.Fragment key={idx}>{part.replaceAll("**", "")}</React.Fragment>
      )
    );
}

function renderInline(text: string): React.ReactNode[] {
  return text.split(NEGRITAS).map((part, idx) =>
    idx % 2 === 1 ? (
      <strong key={idx} className="font-bold">
        {renderCursivas(part.slice(2, -2))}
      </strong>
    ) : (
      <React.Fragment key={idx}>{renderCursivas(part)}</React.Fragment>
    )
  );
}

export function MarkdownBlocks({
  content,
  tono = "normal",
}: {
  content: string;
  /** "peligro" pinta de rojo las viñetas, para el aviso de emergencia. */
  tono?: "normal" | "peligro";
}) {
  const lines = separaRenglones(content);
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-2 pl-0.5">
        {bulletBuffer.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-cuerpo">
            <span
              className={`mt-[0.62em] h-[7px] w-[7px] shrink-0 rounded-[2px] ${
                tono === "peligro" ? "bg-peligro" : "bg-principal"
              }`}
              aria-hidden="true"
            />
            <span className="min-w-0">{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`empty-${index}`);
      return;
    }

    const bulletMatch = line.match(VINETA);
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1]);
      return;
    }

    const numberedMatch = line.match(/^(\d+\.)\s+(.*)$/);
    if (numberedMatch) {
      flushBullets(`num-${index}`);
      // "1. **Todo en negritas**" es un subtítulo; los demás son renglones de una lista
      if (/^\*\*[^*]+\*\*$/.test(numberedMatch[2])) {
        elements.push(
          <h3 key={`num-line-${index}`} className={SUBTITULO}>
            {numberedMatch[1]} {renderInline(numberedMatch[2])}
          </h3>
        );
        return;
      }
      elements.push(
        <div key={`num-line-${index}`} className="flex items-start gap-2 text-cuerpo">
          <span className="shrink-0 font-bold text-principal-fuerte">{numberedMatch[1]}</span>
          <span className="min-w-0">{renderInline(numberedMatch[2])}</span>
        </div>
      );
      return;
    }

    flushBullets(`p-${index}`);

    if (esSubtitulo(line)) {
      elements.push(
        <h3 key={`h-${index}`} className={SUBTITULO}>
          {renderInline(line.replace(RENGLON_CON_GATOS, ""))}
        </h3>
      );
    } else {
      elements.push(
        <p key={`p-${index}`} className="text-cuerpo">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushBullets("final");

  return (
    <div className="min-w-0 max-w-[62ch] [overflow-wrap:anywhere] [&>*+*]:mt-3 [&>*+h3]:mt-4 [&>h3+*]:mt-2">
      {elements}
    </div>
  );
}

type TipoSeccion = { palabra: RegExp; icono: LucideIcon; abierto: boolean; precios?: boolean };

/** Se compara sin mayúsculas ni acentos y gana la primera: precios y alertas van antes. */
const TIPOS_SECCION: TipoSeccion[] = [
  { palabra: /rango/, icono: Banknote, abierto: true, precios: true },
  { palabra: /alerta/, icono: Flag, abierto: true },
  { palabra: /pregunta/, icono: MessageCircleQuestion, abierto: false },
  { palabra: /\bque es\b/, icono: CircleHelp, abierto: false },
  { palabra: /cotizacion/, icono: ClipboardList, abierto: false },
];

/** Un título que no conocemos va abierto, para no esconder nada inesperado. */
const SECCION_DESCONOCIDA: Omit<TipoSeccion, "palabra"> = { icono: FileText, abierto: true };

function tipoDeSeccion(titulo: string) {
  const simple = titulo.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return TIPOS_SECCION.find(({ palabra }) => palabra.test(simple)) ?? SECCION_DESCONOCIDA;
}

/** "📋 **Tu cotización:**" queda "Tu cotización". */
function limpiaTitulo(renglon: string): string {
  const sinMarcas = quitaAsteriscos(renglon.replace(RENGLON_CON_GATOS, "")).trim();
  const limpio = sinMarcas
    .replace(/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s)+/u, "")
    .replace(/[\s:]+$/, "");
  return limpio || sinMarcas;
}

/** Dos viñetas seguidas como "**Agencia:** $1,000 – $2,000 MXN" se ven como dos cajas de precio. */
function BloquesConPrecios({ content }: { content: string }) {
  const bloques: React.ReactNode[] = [];
  let texto: string[] = [];
  let vinetas: string[] = [];

  const cierraTexto = () => {
    if (texto.some((r) => r.trim())) {
      bloques.push(<MarkdownBlocks key={bloques.length} content={texto.join("\n")} />);
    }
    texto = [];
  };

  const cierraVinetas = () => {
    const precios = vinetas.map((r) =>
      r
        .trim()
        .replace(VINETA, "$1")
        .match(/^\*\*([^*]+):\*\*\s*(.*\$.*)$/)
    );
    if (precios.length === 2 && precios.every((p) => p !== null)) {
      cierraTexto();
      bloques.push(
        <dl
          key={bloques.length}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-3 [overflow-wrap:anywhere]"
        >
          {precios.map(([, etiqueta, precio], i) => (
            <div key={i} className="min-w-0 rounded-[0.625rem] bg-suave p-3.5">
              <dt className="text-apoyo">{etiqueta}</dt>
              <dd className="mt-1 text-subtitulo font-bold text-principal-fuerte">
                {renderInline(precio)}
              </dd>
            </div>
          ))}
        </dl>
      );
    } else {
      texto.push(...vinetas);
    }
    vinetas = [];
  };

  for (const renglon of separaRenglones(content)) {
    if (VINETA.test(renglon.trim())) {
      vinetas.push(renglon);
    } else {
      cierraVinetas();
      texto.push(renglon);
    }
  }
  cierraVinetas();
  cierraTexto();

  return <div className="min-w-0 space-y-3">{bloques}</div>;
}

/** Resultado del revisor: cada subtítulo de la IA es un pliegue, en el mismo orden y sin quitar texto. */
export function MarkdownPliegues({ content }: { content: string }) {
  const previo: string[] = [];
  const secciones: { renglon: string; contenido: string[] }[] = [];

  for (const crudo of separaRenglones(content)) {
    const renglon = crudo.trim();
    if (esSubtitulo(renglon)) secciones.push({ renglon, contenido: [] });
    else (secciones.at(-1)?.contenido ?? previo).push(crudo);
  }

  if (secciones.length === 0) return <MarkdownBlocks content={content} />;

  const textoPrevio = previo.join("\n");

  return (
    <div className="min-w-0">
      {textoPrevio.trim() && (
        <div className="pb-3">
          <MarkdownBlocks content={textoPrevio} />
        </div>
      )}
      {secciones.map(({ renglon, contenido }, i) => {
        const texto = contenido.join("\n");
        if (!texto.trim()) {
          return (
            <div key={i} className="py-3">
              <MarkdownBlocks content={renglon} />
            </div>
          );
        }
        const titulo = limpiaTitulo(renglon);
        const { icono, abierto, precios } = tipoDeSeccion(titulo);
        return (
          <Pliegue key={i} icono={icono} titulo={titulo} abierto={abierto}>
            {precios ? <BloquesConPrecios content={texto} /> : <MarkdownBlocks content={texto} />}
          </Pliegue>
        );
      })}
    </div>
  );
}
