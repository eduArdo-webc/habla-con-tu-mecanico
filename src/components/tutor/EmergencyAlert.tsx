import { OctagonAlert } from "lucide-react";
import { MarkdownBlocks } from "@/components/tutor/MarkdownBlocks";

export function EmergencyAlert({ content }: { content: string }) {
  const withoutPrefix = content.replace(/^🛑\s*No manejes el carro[:.,\-—\s]*/i, "").trim();

  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-red-600 bg-red-50 p-4 text-red-950 shadow-sm"
    >
      <div className="flex items-center gap-2 text-base font-extrabold text-red-800">
        <OctagonAlert className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
        <span>🛑 No manejes el carro</span>
      </div>
      {withoutPrefix && (
        <div className="mt-2 text-slate-900">
          <MarkdownBlocks content={withoutPrefix} />
        </div>
      )}
    </div>
  );
}
