"use client";

import type { ReactNode } from "react";
import type { IconName } from "@/game/art/icons";
import { useGameStore } from "@/lib/store";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon } from "./PixelArt";

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "sun", title: "Find them", text: "The person you’re shopping for moves around all day. The villagers know where to look." },
  { icon: "letter", title: "Chat about small things", text: "You can say three things, then time moves on. Ask about their life, then follow up on what they tell you." },
  { icon: "mug", title: "Don’t spill the tea", text: "Small talk is safe. Asking about wishes fills the Spill mug, and so does gossip. If it overflows, the surprise is ruined." },
  { icon: "journal", title: "Jot things down", text: "Tap the pencil beside anything worth remembering, then sort it in your journal. Some things are real passions. Some are red herrings: things they already own, or can’t stand." },
  { icon: "present", title: "Choose one gift", text: "On Christmas morning, go to the market. The best gifts match more than one thing they love, and a tag that mentions a hint helps." },
];

const Key = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded-md border-2 border-cocoa bg-lantern px-1.5 font-pixel text-sm">{children}</kbd>
);

export default function HowToPlay({ onClose }: { onClose: () => void }) {
  const offlineOnly = useGameStore((state) => state.save.offlineOnly);
  const toggleOfflineOnly = useGameStore((state) => state.toggleOfflineOnly);
  return (
    <Dialog label="How to play" onClose={onClose} className="max-w-lg">
      <h2 className="font-pixel text-2xl text-cocoa">How to play</h2>
      <p>Find the perfect gift, without asking for it.</p>
      <ol className="mt-3 space-y-2.5">
        {STEPS.map(({ icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-cocoa bg-dusk">
              <PixelIcon name={icon} scale={icon === "present" ? 2 : 3} />
            </span>
            <div>
              <h3 className="font-pixel leading-tight text-cocoa">{title}</h3>
              <p className="text-sm leading-snug">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-xl bg-white/60 px-3 py-2 text-sm">
        <p className="pointer-coarse:hidden">
          <Key>WASD</Key> or arrow keys to walk · <Key>E</Key> or <Key>Space</Key> to interact · <Key>P</Key> to jot a line down · <Key>J</Key> for the journal
        </p>
        <p className="hidden pointer-coarse:block">
          Walk with the pad on the left. When an arrow bounces, tap the <Key>!</Key> button.
        </p>
      </div>
      <label className="mt-3 flex items-start gap-2 text-sm">
        <input type="checkbox" checked={offlineOnly} onChange={toggleOfflineOnly} className="mt-0.5 size-4 accent-cranberry" />
        Play offline. You choose what to say from the written replies, and nothing is sent to an AI.
      </label>
      <Button className="mt-4 w-full" onClick={onClose}>Got it</Button>
    </Dialog>
  );
}
