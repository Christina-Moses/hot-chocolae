import type { Jotting } from "@/lib/store";
import JotButton from "./JotButton";
import TypedLine from "./TypedLine";

/**
 * One line of speech with its pencil. Both use the same text, so what goes in
 * the journal can never differ from what is on screen.
 */
export default function SpokenLine({ jotting, lineKey, shown }: { jotting: Jotting; lineKey: string; shown: number }) {
  return (
    <>
      <TypedLine key={lineKey} text={jotting.text} shown={shown} />
      <div className="mt-1"><JotButton key={`jot-${lineKey}`} jotting={jotting} /></div>
    </>
  );
}
