import React from "react";

const SUBTITULO = "text-subtitulo font-bold text-principal-fuerte";

/** Renglón corto todo en negritas, como "📋 **Tu cotización:**": la IA lo usa de subtítulo. */
const RENGLON_EN_NEGRITAS = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?\*\*[^*]{1,60}\*\*:?$/u;

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownBlocks({
  content,
  tono = "normal",
}: {
  content: string;
  /** "peligro" pinta de rojo las viñetas, para el aviso de emergencia. */
  tono?: "normal" | "peligro";
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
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
            <span className="min-w-0">{renderInlineBold(item)}</span>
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

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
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
            {numberedMatch[1]} {renderInlineBold(numberedMatch[2])}
          </h3>
        );
        return;
      }
      elements.push(
        <div key={`num-line-${index}`} className="flex items-start gap-2 text-cuerpo">
          <span className="shrink-0 font-bold text-principal-fuerte">{numberedMatch[1]}</span>
          <span className="min-w-0">{renderInlineBold(numberedMatch[2])}</span>
        </div>
      );
      return;
    }

    flushBullets(`p-${index}`);

    const cleanHeading = line.replace(/^#{1,4}\s+/, "");
    const isHeading = /^#{1,4}\s+/.test(line) || RENGLON_EN_NEGRITAS.test(line);

    if (isHeading) {
      elements.push(
        <h3 key={`h-${index}`} className={SUBTITULO}>
          {renderInlineBold(cleanHeading)}
        </h3>
      );
    } else {
      elements.push(
        <p key={`p-${index}`} className="text-cuerpo">
          {renderInlineBold(line)}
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
