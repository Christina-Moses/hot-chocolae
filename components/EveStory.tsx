"use client";

import { useEffect, useRef, useState } from "react";
import { paint } from "@/game/art/paint";
import { drawStoryScene, STORY_H, STORY_W, type StoryScene } from "@/game/art/story";
import {
  REASON_PANELS, REASON_QUESTION, REASON_TITLE, STORY_PANELS, STORY_SOURCE, STORY_TITLE,
} from "@/lib/content/eveStory";
import { playMusicBox } from "@/lib/musicBox";
import { useSettings } from "@/lib/settings";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import LukeReader from "./LukeReader";
import MuteButton from "./MuteButton";

const FADE_OUT_MS = 800;

function ScenePicture({ scene }: { scene: StoryScene }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paint(ctx, drawStoryScene(scene), 0, 0);
  }, [scene]);
  return <canvas ref={canvas} aria-hidden width={STORY_W} height={STORY_H} className="story-picture" />;
}

const REASONS_START = STORY_PANELS.length + 1;
const LAST_PAGE = REASONS_START + REASON_PANELS.length;

/** The Christmas Eve story from Luke 2, then why it matters. The first and last pages are cards. */
export default function EveStory() {
  const closePanel = useGameStore((state) => state.closePanel);
  const muted = useSettings((state) => state.muted);
  const volume = useSettings((state) => state.music);
  const [page, setPage] = useState(0);
  const [reading, setReading] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const markStorySeen = useGameStore((state) => state.markStorySeen);
  const next = useRef<HTMLButtonElement>(null);

  // A mouse click anywhere drops focus. Give it back, so Enter and Escape keep working.
  useEffect(() => {
    if (!reading && !document.activeElement?.closest("[data-story]")) next.current?.focus();
  }, [page, muted, reading]);

  // Reaching the end of the story itself is enough.
  useEffect(() => {
    if (page >= STORY_PANELS.length) markStorySeen();
  }, [page, markStorySeen]);

  useEffect(() => {
    if (!muted && !leaving) return playMusicBox(volume);
  }, [muted, leaving, volume]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(closePanel, FADE_OUT_MS);
    return () => clearTimeout(timer);
  }, [leaving, closePanel]);

  const panel = STORY_PANELS[page - 1];
  const reason = REASON_PANELS[page - REASONS_START];
  const isLast = page === LAST_PAGE;
  const advance = () => (isLast ? setLeaving(true) : setPage(page + 1));

  return (
    <section
      data-story
      role="dialog"
      aria-modal
      aria-label={STORY_TITLE}
      onClick={leaving || isLast ? undefined : advance}
      onKeyDown={(event) => {
        if (event.key === "Escape") setLeaving(true);
      }}
      className={`story ${leaving ? "opacity-0" : ""}`}
    >
      <div className="flex w-full justify-between p-3 sm:p-4">
        <MuteButton />
        <button
          type="button"
          className="hud-button px-3 py-1.5 font-pixel text-sm text-cream"
          onClick={(event) => {
            event.stopPropagation();
            setLeaving(true);
          }}
        >
          Skip
        </button>
      </div>

      <div key={page} aria-live="polite" className="story-page m-auto flex flex-col items-center px-4 text-center">
        {panel ? (
          <>
            <ScenePicture scene={panel.scene} />
            {panel.verse && <p className="mt-4 text-sm font-bold tracking-wide text-lantern">{STORY_SOURCE}</p>}
            <blockquote className={`max-w-2xl text-balance text-lg leading-relaxed sm:text-xl ${panel.verse ? "mt-1" : "mt-5"}`}>
              {panel.verse ? `“${panel.text}”` : panel.text}
              {panel.verse && <cite className="ml-2 whitespace-nowrap text-base text-snow-shadow not-italic">({panel.verse})</cite>}
            </blockquote>
          </>
        ) : reason ? (
          <>
            <h2 className="mb-3 font-pixel text-2xl text-lantern">{REASON_TITLE}</h2>
            <ScenePicture scene={reason.scene} />
            <p className="mt-4 max-w-2xl text-balance text-lg leading-relaxed sm:text-xl">{reason.text}</p>
            {reason.scripture && (
              <blockquote className="mt-3 max-w-2xl text-balance text-lg leading-relaxed text-lantern">
                “{reason.scripture.text}”
                <cite className="ml-2 whitespace-nowrap text-base text-snow-shadow not-italic">({reason.scripture.verse})</cite>
              </blockquote>
            )}
          </>
        ) : (
          <h2 className="max-w-3xl text-balance font-pixel text-4xl leading-tight font-semibold text-cream sm:text-6xl">
            {isLast ? REASON_QUESTION : STORY_TITLE}
          </h2>
        )}
      </div>

      <div className="flex w-full flex-col items-center gap-2 p-4">
        {isLast ? (
          <div className="flex flex-wrap justify-center gap-3">
            <Button tone="plain" onClick={() => setReading(true)}>Read it as Written: Luke 2</Button>
            <Button ref={next} onClick={advance}>Continue</Button>
          </div>
        ) : (
          // No handler of its own: the click bubbles up and turns the page.
          <Button ref={next}>Continue</Button>
        )}
      </div>
      {reading && <LukeReader onClose={() => setReading(false)} />}
    </section>
  );
}
