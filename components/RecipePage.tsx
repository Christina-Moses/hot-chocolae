import { hasScrap, recipeIsWhole, SCRAPS, STEPS } from "@/lib/recipe";
import type { Save } from "@/lib/storage";
import { PixelIcon } from "./PixelArt";

/** The "?" page: torn scraps, each where it fits. It never says what they are for. */
export default function RecipePage({ save }: { save: Save }) {
  const whole = recipeIsWhole(save);
  return (
    <div className="mt-3">
      <p className="text-sm text-cocoa">
        {whole ? "That’s all of it. It smells of cocoa, and it wants a warm pan." : "Torn paper, brown at the edges. The pieces seem to belong together."}
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {SCRAPS.map(({ id, steps }) => hasScrap(save, id) ? (
          <li key={id} className="flex min-h-24 flex-col items-center justify-center rounded-md border border-cocoa/40 bg-[#f3dfb8] p-2 odd:-rotate-1 even:rotate-1">
            <span className="flex gap-3">
              {steps.map((step, i) => (
                <span key={i}>
                  {step === "butter" || step === "almonds"
                    ? <span className="font-pixel text-2xl text-cocoa">{STEPS[step].key.toUpperCase()}</span>
                    : <><PixelIcon name={STEPS[step].icon} /><span className="sr-only">{step}</span></>}
                </span>
              ))}
            </span>
            {steps.includes("butter") && <span className="mt-1 text-center text-xs leading-tight italic">Butter, then Almonds</span>}
          </li>
        ) : (
          <li key={id} className="flex min-h-24 items-center justify-center rounded-md border-2 border-dashed border-cocoa/25 font-pixel text-2xl text-cocoa/40">?</li>
        ))}
      </ul>
    </div>
  );
}
