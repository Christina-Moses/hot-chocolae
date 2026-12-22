"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  label: string;
  onClose: () => void;
  /** "bottom" keeps the village in view above it. */
  position?: "center" | "bottom";
  className?: string;
  children: ReactNode;
}

/** A cream panel over the village. Escape closes it. */
export default function Dialog({ label, onClose, position = "center", className = "", children }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Focus the panel, not a button, so the key that opened it cannot also press something.
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus();
  }, []);

  return (
    <div
      className={`absolute inset-0 z-20 flex justify-center p-3 sm:p-6 ${
        position === "bottom" ? "items-end" : "items-center bg-night/60"
      }`}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        className={`panel-cream pop-in max-h-full w-full overflow-y-auto p-4 text-night outline-none sm:p-5 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
