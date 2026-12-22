"use client";

import { useEffect, useRef, useState } from "react";
import { MESSAGE_MAX } from "@/lib/aiContract";
import { getLevel } from "@/lib/levels";
import { MESSAGES_PER_CHAT, SPILL_MAX, useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { Portrait } from "./PixelArt";

const PLACEHOLDERS = ["Say something…", "And then?", "One last thing…"];

export default function ChatBox() {
  const run = useGameStore((state) => state.run);
  const chat = useGameStore((state) => state.chat);
  const sendMessage = useGameStore((state) => state.sendMessage);
  const leaveChat = useGameStore((state) => state.leaveChat);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const leave = useRef<HTMLButtonElement>(null);

  const spilled = (run?.spill ?? 0) >= SPILL_MAX;
  const waiting = chat?.waiting ?? false;
  const over = !waiting && (spilled || chat?.messagesLeft === 0);

  useEffect(() => {
    // Wait a frame, or the E that opened the chat is typed into it.
    const frame = requestAnimationFrame(() => (over ? leave : input).current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [over, waiting]);

  if (!run || !chat) return null;
  const level = getLevel(run.levelId);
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
            <div role="img" aria-label={`${chat.messagesLeft} messages left`} className="flex shrink-0 gap-1">
              {Array.from({ length: MESSAGES_PER_CHAT }, (_, i) => (
                <span key={i} className={`size-3 rounded-sm border-2 border-cocoa ${i < chat.messagesLeft ? "bg-lantern" : ""}`} />
              ))}
            </div>
          </div>
          {run.skating && <p className="text-sm text-pine">Skating side by side. It’s easier to talk like this.</p>}
          {chat.playerLine && <p className="mt-1 truncate text-sm text-cocoa-light">You: {chat.playerLine}</p>}
          <p key={`${chat.messagesLeft}-${waiting}`} aria-live="polite" className="pop-in mt-1 min-h-12 text-lg leading-snug">
            {waiting ? (
              <span className="text-cocoa-light">
                {level.name} is typing
                {[0, 1, 2].map((i) => (
                  <span key={i} className="typing-dot" style={{ animationDelay: `${i * 160}ms` }}>.</span>
                ))}
              </span>
            ) : (
              chat.reply ?? (run.skating ? `${level.name} glides along beside you.` : level.arrival)
            )}
          </p>
          {chat.foundHint && (
            <p role="status" className="pop-in mt-1 font-pixel text-pine">+ New hint in your journal</p>
          )}
        </div>
      </div>

      {over ? (
        <Button ref={leave} className="mt-3 w-full" onClick={leaveChat}>{spilled ? "Oh no…" : "Say goodbye"}</Button>
      ) : (
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim() || waiting) return;
            void sendMessage(text);
            setText("");
          }}
        >
          <input
            ref={input}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              // Still holding the key that opened the chat.
              if (event.repeat && !text && event.key !== "Escape") event.preventDefault();
            }}
            maxLength={MESSAGE_MAX}
            readOnly={waiting}
            autoComplete="off"
            aria-label={`Your message to ${level.name}`}
            placeholder={waiting ? "" : PLACEHOLDERS[MESSAGES_PER_CHAT - chat.messagesLeft]}
            className="min-w-0 flex-1 basis-48 rounded-xl border-4 border-cocoa bg-white px-3 py-2 text-night outline-none focus:border-cocoa-light"
          />
          <Button type="submit" disabled={waiting || !text.trim()}>Say it</Button>
          <Button tone="plain" disabled={waiting} onClick={leaveChat}>{started ? "Leave" : "Not now"}</Button>
        </form>
      )}
    </Dialog>
  );
}
