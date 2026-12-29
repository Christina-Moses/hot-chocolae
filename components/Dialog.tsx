"use client";

import { useEffect, useRef, type ReactNode } from "react";

const POSITIONS = {
  center: "items-center bg-night/60",
  bottom: "items-end",
  stage: "items-center bg-night",
  sky: "items-center story-sky",
};

interface Props {
  label: string;
  onClose: () => void;
  /** "bottom" keeps the village in view above it. "stage" and "sky" hide the village. */
  position?: keyof typeof POSITIONS;
  className?: string;
  /** Who is speaking, on a little tag over the top edge. */
  nameTag?: string;
  panelClassName?: string;
  /** Drawn behind the panel. With the "sky" there is no panel at all, only words. */
  backdrop?: ReactNode;
  children: ReactNode;
}

/** A cream panel over the village. Escape closes it. */
export default function Dialog({ label, onClose, position = "center", className = "", nameTag, panelClassName = "", backdrop, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Focus the panel, not a button, so the key that opened it cannot also press something.
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus();
  }, []);

  // A button that goes away once pressed takes the focus with it. Catch it, or Escape and Tab stop working.
  useEffect(() => {
    if (document.activeElement === document.body) panel.current?.focus({ preventScroll: true });
  });

  return (
    <div
      onMouseDown={(event) => {
        // Nor should a click beside the panel.
        if (event.target === event.currentTarget) event.preventDefault();
      }}
      className={`absolute inset-0 z-20 flex justify-center p-3 sm:p-6 ${POSITIONS[position]}`}
    >
      {backdrop}
      <div
        ref={panel}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        className={`pop-in relative flex max-h-full w-full flex-col text-night outline-none ${nameTag ? "pt-4" : ""} ${className}`}
      >
        {nameTag && <h2 className="name-tag">{nameTag}</h2>}
        <div className={`min-h-0 overflow-y-auto ${position === "sky" ? "flex h-full flex-col" : nameTag ? "speech-box px-4 pt-5 pb-3" : "panel-cream p-5 sm:p-6"} ${panelClassName}`}>{children}</div>
      </div>
    </div>
  );
}
