"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Button from "./Button";

/** Moves on to the next line. Takes focus, so Enter, Space and E all work. */
export default function ContinueButton({ onClick, children = "Continue" }: { onClick: () => void; children?: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Wait a frame, or the key that opened the panel also presses this.
    const frame = requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Button
      ref={button}
      className="w-full"
      onClick={onClick}
      onKeyDown={(event) => {
        // A held key must not race through the lines.
        if (event.repeat && event.key !== "Tab") event.preventDefault();
        else if (event.key.toLowerCase() === "e") onClick();
      }}
    >
      {children} <span aria-hidden>▸</span>
    </Button>
  );
}
