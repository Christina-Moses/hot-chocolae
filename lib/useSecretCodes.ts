import { useEffect } from "react";
import { useGameStore } from "./store";

/** The Cocoa Code: turns Marshmallow mode on and off. */
const COCOA_CODE = "arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a";
/** For testing: opens every level, or closes them again. */
export const DEV_WORD = "fragile";
const LONGEST = COCOA_CODE.split(" ").length;

/** Listens for the codes that can be typed on the title screen. */
export function useSecretCodes(): void {
  useEffect(() => {
    let typed: string[] = [];
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      // The door has its own text box for the word.
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      typed = [...typed, event.key.toLowerCase()].slice(-LONGEST);
      const recent = typed.join(" ");
      const { toggleMarshmallow, toggleDevUnlock } = useGameStore.getState();
      if (recent.endsWith(COCOA_CODE)) toggleMarshmallow();
      else if (typed.join("").endsWith(DEV_WORD)) toggleDevUnlock();
      else return;
      typed = [];
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
