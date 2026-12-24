import { OctagonAlert } from "lucide-react";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";

export function EmergencyAlert({ content }: { content: string }) {
  const withoutPrefix = content.replace(/^🛑\s*No manejes el carro[:.,\-—\s]*/i, "").trim();

  return (
    <div
      role="alert"
      className="overflow-hidden rounded-panel border-2 border-peligro bg-superficie text-tinta"
    >
      <div className="flex flex-wrap items-center gap-3 bg-peligro px-4 py-3.5 text-seccion-ancha font-bold text-white">
        <OctagonAlert className="h-[2.125rem] w-[2.125rem] shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 basis-36">No manejes el carro</span>
      </div>
      {withoutPrefix && (
        <div className="px-4 pb-[18px] pt-3.5 [&>div>p:first-child]:text-subtitulo [&>div>p:first-child]:font-medium">
          <MarkdownBlocks content={withoutPrefix} tono="peligro" />
        </div>
      )}
    </div>
  );
}
