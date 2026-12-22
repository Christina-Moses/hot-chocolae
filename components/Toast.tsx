"use client";

import { useEffect } from "react";
import { useGameStore } from "@/lib/store";
import { PixelIcon } from "./PixelArt";

const SHOWN_MS = 5000;

/** Announces an egg, or a secret code, over whatever is on screen. */
export default function Toast() {
  const toast = useGameStore((state) => state.toast);
  const clearToast = useGameStore((state) => state.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(clearToast, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  return (
    <div role="status" className="pointer-events-none absolute inset-x-0 top-44 z-50 flex justify-center px-4 md:top-4">
      {toast && (
        <div key={toast.title} className="panel-dusk pop-in flex max-w-sm items-center gap-3 px-4 py-2.5">
          <PixelIcon name={toast.icon} />
          <div>
            <p className="font-pixel text-lg leading-tight text-lantern">{toast.title}</p>
            <p className="text-sm leading-snug">{toast.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}
