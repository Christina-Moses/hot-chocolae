import type { ReactNode } from "react";

/** One line of the settings: what it is, and the control for it. */
export default function Row({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b-2 border-dashed border-cocoa/15 py-3 last:border-0">
      <div className="min-w-0">
        <p className="font-pixel text-lg leading-tight text-cocoa">{title}</p>
        {note && <p className="text-sm leading-snug">{note}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
