"use client";

import { useState } from "react";
import { getLevel } from "@/lib/levels";
import { useGameStore, type ImportResult } from "@/lib/store";
import Button from "./Button";
import { GameSummary } from "./SavedGames";
import Row from "./SettingsRow";

const TROUBLE = {
  unreadable: "That code doesn’t look complete. Copy all of it, from COCOA to the very last letter.",
  full: "All three slots are full. Delete one first, then try again.",
  progress: "Your hearts and secrets are here now.",
};

function describe(result: ImportResult): string {
  if (typeof result !== "number") return TROUBLE[result];
  const game = useGameStore.getState().games[result];
  return game ? `${getLevel(game.run.levelId).name}’s game is waiting in slot ${result + 1}.` : "Done.";
}

/** The code itself, for when the clipboard is out of reach. */
function CodeBox({ code, copied }: { code: string; copied: boolean }) {
  return (
    <div className="mt-2 rounded-2xl border-2 border-dashed border-cocoa/40 bg-white/60 p-3 text-sm">
      <p role="status">
        <span className="font-pixel text-cocoa">{copied ? "Copied! " : "Copy this code. "}</span>
        Paste it under “Bring in a save” on your other device.
      </p>
      <textarea
        readOnly
        rows={3}
        value={code}
        aria-label="Save code"
        onFocus={(event) => event.currentTarget.select()}
        className="mt-2 w-full resize-none rounded-lg border-2 border-cocoa/50 bg-cream p-2 font-mono text-xs break-all select-text"
      />
    </div>
  );
}

export default function SavesTab() {
  const games = useGameStore((state) => state.games);
  const saveSlot = useGameStore((state) => state.saveSlot);
  const inVillage = useGameStore((state) => state.screen === "village");
  const { deleteGame, exportCode, importCode, startFresh, goToTitle } = useGameStore.getState();
  const [shown, setShown] = useState<{ slot: number | null; code: string; copied: boolean } | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [pasted, setPasted] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [sure, setSure] = useState(false);

  const copy = async (slot: number | null) => {
    const code = await exportCode(slot);
    const copied = await navigator.clipboard?.writeText(code).then(() => true, () => false) ?? false;
    setShown({ slot, code, copied });
  };

  return (
    <div className="pt-2">
      {inVillage && (
        <Row title="Take a break" note="The game saves itself, so you can stop whenever you like.">
          <Button tone="plain" onClick={goToTitle}>Title screen</Button>
        </Row>
      )}
      <ul className="space-y-2 py-2">
        {games.map((game, i) => (
          <li key={i} className="rounded-2xl border border-cocoa/30 bg-[#fffaf0] p-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex min-w-0 flex-1 basis-48 items-center gap-3">
                <span aria-hidden className="font-digits font-bold text-cocoa-light">{i + 1}</span>
                <GameSummary game={game} scale={2} />
              </span>
              {game && (
                <span className="flex gap-1">
                  <button type="button" className="pill" onClick={() => void copy(i)}>Copy code</button>
                  {i === saveSlot ? (
                    <span className="px-2 py-1 font-pixel text-sm text-pine">Playing</span>
                  ) : deleting === i ? (
                    <button type="button" className="pill bg-cranberry! text-cream!" onClick={() => { deleteGame(i); setDeleting(null); setShown(null); }}>
                      Really delete?
                    </button>
                  ) : (
                    <button type="button" aria-label={`Delete save ${i + 1}`} className="pill" onClick={() => setDeleting(i)}>✕</button>
                  )}
                </span>
              )}
            </div>
            {shown?.slot === i && <CodeBox {...shown} />}
          </li>
        ))}
      </ul>
      {games.every((game) => !game) && (
        <>
          <Row title="Hearts and secrets" note="No games in progress, but you can still take these with you.">
            <Button tone="plain" onClick={() => void copy(null)}>Copy code</Button>
          </Row>
          {shown?.slot === null && <CodeBox {...shown} />}
        </>
      )}
      <form
        className="border-b-2 border-dashed border-cocoa/15 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          void importCode(pasted).then((found) => {
            setResult(describe(found));
            if (found !== "unreadable" && found !== "full") setPasted("");
          });
        }}
      >
        <label htmlFor="save-code" className="font-pixel text-lg leading-tight text-cocoa">Bring in a save</label>
        <p className="text-sm leading-snug">A code holds one game, plus your hearts and secrets. No account, and nothing about you.</p>
        <div className="mt-2 flex gap-2">
          <textarea
            id="save-code"
            rows={1}
            value={pasted}
            onChange={(event) => { setPasted(event.target.value); setResult(null); }}
            placeholder="COCOA1-…"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="min-w-0 flex-1 resize-none rounded-xl border-2 border-cocoa bg-white px-3 py-2 font-mono text-sm outline-none"
          />
          <Button type="submit" disabled={!pasted.trim()}>Bring in</Button>
        </div>
        {result && <p role="status" className="mt-2 font-pixel text-sm text-cocoa">{result}</p>}
      </form>
      <Row title="Start fresh" note={sure ? "Every save, heart and secret will be gone for good. Your settings stay." : "Clear everything, and begin again."}>
        {sure ? (
          <div className="flex flex-col gap-2">
            <Button autoFocus tone="plain" onClick={() => setSure(false)}>Keep it</Button>
            <Button className="bg-cranberry! text-cream!" onClick={startFresh}>Clear it all</Button>
          </div>
        ) : (
          <Button tone="plain" onClick={() => setSure(true)}>Start fresh</Button>
        )}
      </Row>
    </div>
  );
}
