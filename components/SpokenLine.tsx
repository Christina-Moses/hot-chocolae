import type { Jotting } from "@/lib/store";
import JotButton from "./JotButton";

/**
 * One line of speech with its pencil. Both use the same text, so what goes in
 * the journal can never differ from what is on screen.
 */
export default function SpokenLine({ jotting, lineKey }: { jotting: Jotting; lineKey: string }) {
  return (
    <>
      <p key={lineKey} aria-live="polite" className="pop-in mt-1 min-h-14 text-lg leading-snug">{jotting.text}</p>
      <div className="mt-1"><JotButton key={`jot-${lineKey}`} jotting={jotting} /></div>
    </>
  );
}
