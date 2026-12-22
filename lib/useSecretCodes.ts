import { useEffect } from "react";
import { useGameStore } from "./store";

const KONAMI = "arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a";
/** For testing: opens every level, or closes them again. */
const DEV_UNLOCK = "u n l o c k";
const LONGEST = KONAMI.split(" ").length;

/** Listens for the codes that can be typed on the title screen. */
export function useSecretCodes(): void {
  useEffect(() => {
    let typed: string[] = [];
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      typed = [...typed, event.key.toLowerCase()].slice(-LONGEST);
      const recent = typed.join(" ");
      const { toggleMarshmallow, toggleDevUnlock } = useGameStore.getState();
      if (recent.endsWith(KONAMI)) toggleMarshmallow();
      else if (recent.endsWith(DEV_UNLOCK)) toggleDevUnlock();
      else return;
      typed = [];
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
