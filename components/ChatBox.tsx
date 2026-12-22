"use client";

import { useEffect, useRef, useState } from "react";
import { MESSAGE_MAX } from "@/lib/aiContract";
import { getLevel } from "@/lib/levels";
import { lineToJot, MESSAGES_PER_CHAT, SPILL_MAX, useGameStore } from "@/lib/store";
import Button from "./Button";
import ContinueButton from "./ContinueButton";
import Dialog from "./Dialog";
import JotButton from "./JotButton";
import { Portrait } from "./PixelArt";
import { useSpeech } from "./useSpeech";

export default function ChatBox() {
  const run = useGameStore((state) => state.run);
  const chat = useGameStore((state) => state.chat);
  const choose = useGameStore((state) => state.choose);
  const sendMessage = useGameStore((state) => state.sendMessage);
  const leaveChat = useGameStore((state) => state.leaveChat);
  const [text, setText] = useState("");
  const replies = useRef<HTMLUListElement>(null);
  const leave = useRef<HTMLButtonElement>(null);

  const level = run && getLevel(run.levelId);
  const said = chat?.reply ?? (run?.skating ? `${level?.name} glides along beside you.` : level?.arrival) ?? "";
  const speech = useSpeech(said, chat?.messagesLeft ?? 0);
  const waiting = chat?.waiting ?? false;
  const speaking = !waiting && !speech.done;
  const spilled = (run?.spill ?? 0) >= SPILL_MAX;
  const over = spilled || chat?.messagesLeft === 0;
  const listening = !waiting && speech.done;

  useEffect(() => {
    if (!listening) return;
    // Wait a frame, or the key that ended the last line also presses this.
    const frame = requestAnimationFrame(() => (over ? leave : replies).current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [listening, over]);

  useEffect(() => {
    if (!listening || over) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.target instanceof HTMLInputElement) return;
      const choice = chat?.choices[Number(event.key) - 1];
      if (choice) void choose(choice);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listening, over, chat, choose]);

  if (!level || !run || !chat) return null;
  // The skating greeting is not something anybody said.
  const canJot = chat.reply !== null || !run.skating;
  const started = chat.playerLine !== null;

  return (
    <Dialog label={`Talking to ${level.name}`} onClose={leaveChat} position="bottom" className="max-w-2xl">
      <div className="flex gap-4">
        <Portrait character={level.sprite} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-pixel text-xl text-cocoa">
              {level.name}
              {chat.mood === "suspicious" && <span className="ml-2 text-base text-cranberry">is getting suspicious</span>}
            </h2>
            <div role="img" aria-label={`${chat.messagesLeft} replies left`} className="flex shrink-0 gap-1">
              {Array.from({ length: MESSAGES_PER_CHAT }, (_, i) => (
                <span key={i} className={`size-3 rounded-sm border-2 border-cocoa ${i < chat.messagesLeft ? "bg-lantern" : ""}`} />
              ))}
            </div>
          </div>
          {run.skating && <p className="text-sm text-pine">Skating side by side. It’s easier to talk like this.</p>}
          {chat.playerLine && <p className="mt-1 line-clamp-2 text-sm text-cocoa-light">You: {chat.playerLine}</p>}
          <p key={`${chat.messagesLeft}-${waiting}-${speech.index}`} aria-live="polite" className="pop-in mt-1 min-h-14 text-lg leading-snug">
            {waiting ? (
              <span className="text-cocoa-light">
                {level.name} is typing
                {[0, 1, 2].map((i) => (
                  <span key={i} className="typing-dot" style={{ animationDelay: `${i * 160}ms` }}>.</span>
                ))}
              </span>
            ) : (
              speech.line
            )}
          </p>
          {!waiting && canJot && (
            <div className="mt-1"><JotButton jotting={lineToJot(speech.line, level.name, chat.clue)} /></div>
          )}
        </div>
      </div>

      {speaking && (
        <div className="mt-3">
          <ContinueButton key={`${chat.messagesLeft}-${speech.index}`} onClick={speech.next} />
        </div>
      )}
      {listening && over && (
        <Button ref={leave} className="mt-3 w-full" onClick={leaveChat}>{spilled ? "Oh no…" : "Say goodbye"}</Button>
      )}
      {listening && !over && (
        <>
          <ul ref={replies} tabIndex={-1} aria-label="What you could say" className="mt-3 space-y-2 outline-none">
            {chat.choices.map((choice, i) => (
              <li key={choice.text}>
                <button
                  type="button"
                  onClick={() => void choose(choice)}
                  className="reply-choice"
                >
                  <span aria-hidden className="font-digits font-bold text-cocoa-light pointer-coarse:hidden">{i + 1}</span>
                  <span>{choice.text}</span>
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-2 flex flex-wrap justify-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!text.trim()) return;
              void sendMessage(text);
              setText("");
            }}
          >
            {chat.canType && (
              <>
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  maxLength={MESSAGE_MAX}
                  autoComplete="off"
                  aria-label={`Your own words to ${level.name}`}
                  placeholder="Or say it in your own words…"
                  className="min-w-0 flex-1 basis-48 rounded-xl border-4 border-cocoa bg-white px-3 py-2 text-night outline-none focus:border-cocoa-light"
                />
                <Button type="submit" disabled={!text.trim()}>Say it</Button>
              </>
            )}
            <Button tone="plain" onClick={leaveChat}>{started ? "Leave" : "Not now"}</Button>
          </form>
        </>
      )}
    </Dialog>
  );
}
