import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownBlocks({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const elements: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="my-2 space-y-1.5 pl-1">
        {bulletBuffer.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm leading-relaxed sm:text-[15px]">
            <span
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
              aria-hidden="true"
            />
            <span>{renderInlineBold(item)}</span>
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
      elements.push(
        <div
          key={`num-line-${index}`}
          className="my-1.5 flex items-start gap-2 text-sm leading-relaxed sm:text-[15px]"
        >
          <span className="font-bold text-blue-800">{numberedMatch[1]}</span>
          <span>{renderInlineBold(numberedMatch[2])}</span>
        </div>
      );
      return;
    }

    flushBullets(`p-${index}`);

    const cleanHeading = line.replace(/^#{1,4}\s+/, "");
    const isHeading = /^#{1,4}\s+/.test(line);

    if (isHeading) {
      elements.push(
        <h3 key={`h-${index}`} className="mt-3 text-base font-bold text-slate-950">
          {renderInlineBold(cleanHeading)}
        </h3>
      );
    } else {
      elements.push(
        <p key={`p-${index}`} className="my-1.5 text-sm leading-relaxed sm:text-[15px]">
          {renderInlineBold(line)}
        </p>
      );
    }
  });

  flushBullets("final");

  return <div className="space-y-1">{elements}</div>;
}
