"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { drawSnowman } from "@/game/art/snowman";
import { useSettings } from "@/lib/settings";
import {
  CATALOG_MAX, choicesFor, hasEverything, isInCatalog, isRare, outfitKey, PART_NAMES, PARTS, randomOutfit, snowmanNow, WARDROBE, type Outfit, type Part,
} from "@/lib/snowman";
import { playSound } from "@/lib/sounds";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import JotButton from "./JotButton";
import { PixelArt } from "./PixelArt";

function Picture({ outfit, scale }: { outfit: Outfit; scale: number }) {
  const key = outfitKey(outfit);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the key stands for the whole outfit
  const rows = useMemo(() => drawSnowman(outfit).cells, [key]);
  return <PixelArt rows={rows} scale={scale} />;
}

const nameOf = (part: Part, id: string) => WARDROBE[part].find((option) => option.id === id)?.name ?? "";
const describe = (outfit: Outfit) => PARTS.filter((part) => outfit[part] !== "none").map((part) => nameOf(part, outfit[part])).join(", ");

type Page = Part | "catalog";
const PAGES: Page[] = [...PARTS, "catalog"];

const TILE = "relative flex items-center justify-center rounded-xl border-2 bg-dusk p-1";

function Catalog({ now, onWear }: { now: Outfit; onWear: (outfit: Outfit) => void }) {
  const catalog = useGameStore((state) => state.save.catalog);
  const removeOutfit = useGameStore((state) => state.removeOutfit);
  if (!catalog.length) return <p className="py-6 text-center text-sm">Nobody on the shelf yet. Save an outfit, and he’ll be here in every game you play.</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {catalog.map((outfit) => {
        const key = outfitKey(outfit);
        return (
          <li key={key} className="relative">
            <button type="button" aria-label={`Wear: ${describe(outfit)}`} title={describe(outfit)} onClick={() => onWear(outfit)} className={`${TILE} cursor-pointer ${key === outfitKey(now) ? "border-cranberry" : "border-cocoa/40 hover:border-cocoa"}`}>
              <Picture outfit={outfit} scale={2} />
            </button>
            <button
              type="button" aria-label={`Take off the shelf: ${describe(outfit)}`} title="Take off the shelf" onClick={() => removeOutfit(outfit)}
              className="absolute -top-1.5 -right-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-cocoa bg-cream text-xs leading-none text-cocoa hover:bg-lantern"
            >
              ×
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Dressing the snowman by the pond. Whatever he has on is what everybody sees. */
export default function SnowmanBuilder() {
  const run = useGameStore((state) => state.run);
  const save = useGameStore((state) => state.save);
  const message = useGameStore((state) => state.message);
  const jotting = useGameStore((state) => state.jotting);
  const dressSnowman = useGameStore((state) => state.dressSnowman);
  const saveOutfit = useGameStore((state) => state.saveOutfit);
  const closePanel = useGameStore((state) => state.closePanel);
  const keeps = useSettings((state) => state.keepSnowman);
  const [page, setPage] = useState<Page>("size");
  const tabs = useRef<HTMLDivElement>(null);
  if (!run) return null;
  const now = snowmanNow(run, keeps);
  const isSaved = isInCatalog(save.catalog, now);
  const isFull = save.catalog.length >= CATALOG_MAX;

  const wear = (outfit: Outfit) => {
    playSound("pat");
    dressSnowman(outfit);
  };
  const onArrow = (event: KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    const next = (PAGES.indexOf(page) + by + PAGES.length) % PAGES.length;
    setPage(PAGES[next]);
    tabs.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <Dialog label="The snowman" onClose={closePanel} className="max-w-lg">
      <div className="flex items-center gap-4">
        <div role="img" aria-label={`The snowman: ${describe(now)}`} className="shrink-0 rounded-2xl border-4 border-cocoa bg-dusk px-1 pt-1"><Picture outfit={now} scale={3} /></div>
        <div className="min-w-0">
          <h2 className="font-pixel text-2xl leading-tight text-cocoa">The snowman</h2>
          {message && <p className="mt-1 text-sm leading-snug">{message}</p>}
          {jotting && <div className="mt-1.5"><JotButton jotting={jotting} /></div>}
        </div>
      </div>
      <div ref={tabs} role="tablist" aria-label="What to change" onKeyDown={onArrow} className="mt-3 flex flex-wrap gap-1.5">
        {PAGES.map((name) => (
          <button key={name} type="button" role="tab" aria-selected={name === page} tabIndex={name === page ? 0 : -1} onClick={() => setPage(name)} className={`pill ${name === page ? "bg-lantern!" : ""}`}>
            {name === "catalog" ? `Catalog (${save.catalog.length})` : PART_NAMES[name]}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={page === "catalog" ? "Snowman Catalog" : PART_NAMES[page]} className="mt-3 min-h-44">
        {page === "catalog" ? <Catalog now={now} onWear={wear} /> : (
          <>
            <div role="radiogroup" aria-label={PART_NAMES[page]} className="flex flex-wrap gap-2">
              {choicesFor(page, save, now).map(({ id, name }) => (
                <button
                  key={id} type="button" role="radio" aria-checked={id === now[page]} aria-label={name} title={name}
                  onClick={() => wear({ ...now, [page]: id })}
                  className={`${TILE} cursor-pointer ${id === now[page] ? "border-cranberry" : isRare(page, id) ? "border-lantern" : "border-cocoa/40 hover:border-cocoa"}`}
                >
                  <Picture outfit={{ ...now, [page]: id }} scale={2} />
                </button>
              ))}
            </div>
            <p aria-live="polite" className="mt-2 text-sm">
              <span className="font-bold text-cocoa">{nameOf(page, now[page])}.</span>{isRare(page, now[page]) && " You don’t see many of those."}
            </p>
          </>
        )}
      </div>
      {!hasEverything(save) && page !== "catalog" && <p className="text-xs text-cocoa">He has a feeling there’s more to wear somewhere in the Hollow.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="flex-1" onClick={closePanel}>Done</Button>
        <Button tone="plain" onClick={() => wear(randomOutfit(save, now))}>Surprise me</Button>
        <Button tone="plain" disabled={isSaved || isFull} onClick={saveOutfit}>{isSaved ? "On the shelf" : isFull ? "Shelf is full" : "Save outfit"}</Button>
      </div>
    </Dialog>
  );
}
