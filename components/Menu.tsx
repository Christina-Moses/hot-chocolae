"use client";

import { MENU, REGULARS } from "@/lib/content/menu";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";

/** The board on the café wall. */
export default function Menu() {
  const closePanel = useGameStore((state) => state.closePanel);
  return (
    <Dialog label="Café menu board" onClose={closePanel} className="max-w-md" panelClassName="bg-night! text-cream!">
      <h2 className="text-center font-pixel text-2xl text-lantern">Hot Chocolae Café</h2>
      <dl className="mt-3 space-y-1">
        {MENU.map(([item, price]) => (
          <div key={item} className="flex justify-between gap-4">
            <dt>{item}</dt>
            <dd className="font-bold">{price}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-4 border-t-2 border-dashed border-snow-shadow/40 pt-3 font-pixel text-aurora">The usuals</h3>
      <dl className="mt-1 space-y-1 text-sm text-snow-shadow">
        {REGULARS.map(([who, order]) => (
          <div key={who} className="flex justify-between gap-4">
            <dt className="shrink-0">{who}</dt>
            <dd className="text-right">{order}</dd>
          </div>
        ))}
      </dl>
      <Button className="mt-5 w-full" onClick={closePanel}>Step back</Button>
    </Dialog>
  );
}
