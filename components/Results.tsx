"use client";

import { EGG_TOTAL, eggsFound } from "@/lib/eggs";
import { getLevel, LEVELS } from "@/lib/levels";
import { bestGift, isPerfectGift, makeProfile } from "@/lib/profile";
import type { Note } from "@/lib/run";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Hearts from "./Hearts";
import { PixelIcon } from "./PixelArt";

function verdict(notes: Pick<Note, "mark" | "isHerring">[], told: boolean): string {
  if (!notes.length) return told ? "It came up, but you didn’t keep a note of it" : "You never heard about it";
  const sorted = notes.filter((note) => note.mark);
  if (!sorted.length) return "You kept a note of it, but left it unsorted";
  const right = sorted.every((note) => (note.mark === "herring") === note.isHerring);
  return right ? "You called it" : "You marked it the wrong way round";
}

export default function Results() {
  const run = useGameStore((state) => state.run);
  const outcome = useGameStore((state) => state.outcome);
  const save = useGameStore((state) => state.save);
  const startRun = useGameStore((state) => state.startRun);
  const goToTitle = useGameStore((state) => state.goToTitle);
  if (!run || !outcome) return null;
  const level = getLevel(run.levelId);
  const profile = makeProfile(run.seed, level);
  const given = level.gifts.find((gift) => gift.id === outcome.giftId);
  const perfect = given !== undefined && isPerfectGift(profile, level, given);
  const best = perfect ? given : bestGift(profile, level);
  const opened = Object.values(LEVELS).some(
    ({ unlock }) => unlock?.levelId === level.id && outcome.hearts >= unlock.hearts && outcome.previousBest < unlock.hearts,
  );
  const pinned = run.stickers.map(({ topicId, isHerring, sort }) => ({
    topicId, isHerring, mark: sort === "loves" ? ("real" as const) : sort === "has" ? ("herring" as const) : undefined,
  }));
  const notesOn = (id: string) => [...run.notes, ...pinned].filter((note) => note.topicId === id);

  const list = (title: string, topics: { id: string; label: string }[]) => (
    <div>
      <h3 className="font-pixel text-lg text-cocoa">{title}</h3>
      <ul className="mt-1 space-y-1">
        {topics.map((topic) => (
          <li key={topic.id} className="rounded-2xl border border-cocoa/25 bg-[#fffaf0] px-3 py-1.5 leading-tight">
            <span className="inline-block font-bold first-letter:uppercase">{topic.label}</span>
            <span className="block text-sm text-cocoa-light">{verdict(notesOn(topic.id), run.told.includes(topic.id))}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <section aria-label="Results" className="screen">
      <div className="panel-cream w-full max-w-2xl p-6 text-night">
        <h2 className="flex items-center justify-center gap-3 text-center font-pixel text-3xl text-cocoa">
          <PixelIcon name="present" scale={2} /> Merry Christmas, {level.name} <PixelIcon name="present" scale={2} />
        </h2>
        <div className="mt-3"><Hearts count={outcome.hearts} scale={4} /></div>
        <p className="mt-2 text-center font-pixel text-sm text-cocoa-light">The best gifts come from listening, not asking.</p>
        <p className="mt-2 text-center">
          {outcome.hearts > outcome.previousBest ? "A new best!" : `Best so far: ${save.best[level.id]} of 5 hearts`}
          {" · "}Eggs: {eggsFound(save).length}/{EGG_TOTAL}
          {run.eggs.length > 0 && ` (${run.eggs.length} this run)`}
        </p>
        {opened && (
          <p role="status" className="pop-in mx-auto mt-3 flex w-fit items-center gap-3 rounded-lg bg-dusk px-4 py-2 font-pixel text-cream">
            <PixelIcon name="frostedDoor" scale={2} />
            Somewhere, a frosted door clicks open. Try the title screen.
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {list(`${level.name} was hinting at`, profile.interests)}
          <div className="space-y-4">
            {list("Red herrings", profile.herrings)}
            <div>
              <h3 className="font-pixel text-lg text-cocoa">
                {perfect ? "You found the perfect gift" : "The perfect gift was"}
              </h3>
              <div className="mt-1 flex items-center gap-3 rounded-lg bg-lantern/40 px-3 py-2">
                <PixelIcon name={best.icon} />
                <span className="font-bold leading-tight">{best.name}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button autoFocus className="flex-1" onClick={() => startRun(level.id)}>One more try</Button>
          <Button tone="plain" onClick={goToTitle}>Title screen</Button>
        </div>
        <p className="mt-2 text-center text-sm text-cocoa-light">Every run hides different hints and a different answer.</p>
      </div>
    </section>
  );
}
