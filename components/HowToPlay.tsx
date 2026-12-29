"use client";

import type { ReactNode } from "react";
import type { IconName } from "@/game/art/icons";
import Button from "./Button";
import Dialog from "./Dialog";
import { PixelIcon } from "./PixelArt";

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "sun", title: "Find them", text: "The person you’re shopping for moves around all day. The villagers know where to look." },
  { icon: "moon", title: "Spend your moments", text: "Each day has four. Walking about and popping home are free, but any other visit indoors uses one, and so does a chat or some gossip. You can look closely at two things per visit." },
  { icon: "letter", title: "Chat about small things", text: "You can say three things. Ask about their life, then follow up on what they tell you." },
  { icon: "mug", title: "Don’t spill the tea", text: "Small talk is safe. Asking about wishes fills the Spill mug, and so does gossip. If it overflows, the surprise is ruined." },
  { icon: "journal", title: "Jot things down", text: "Tap the pencil beside anything worth remembering, or Notice things that catch your eye, then sort them in your journal. Some things are real passions. Some are red herrings: things they already own, or can’t stand." },
  { icon: "present", title: "Choose one gift", text: "On Christmas morning, go to the market. The best gifts match more than one thing they love, and a tag that mentions a hint helps. Take it home to wrap it: the right paper or ribbon helps too." },
];

export const Key = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded-md border-2 border-cocoa bg-lantern px-1.5 font-pixel text-sm">{children}</kbd>
);

export default function HowToPlay({ onClose }: { onClose: () => void }) {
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
        <p className="touch:hidden">
          <Key>WASD</Key> or arrow keys to walk · <Key>E</Key> or <Key>Space</Key> to interact · <Key>Shift</Key> to jump · <Key>P</Key> to jot a line down · <Key>J</Key> for the journal
        </p>
        <p className="hidden touch:block">
          Walk with the pad, or swap it for a joystick in the settings. When an arrow bounces, tap the <Key>E</Key> button. The small arrow button jumps.
        </p>
      </div>
      <p className="mt-3 flex items-center gap-3 text-sm">
        <PixelIcon name="mitten" scale={2} />
        Sound, offline play and comfort options are in the settings. Look for the mitten in the corner.
      </p>
      <Button className="mt-4 w-full" onClick={onClose}>Got it</Button>
    </Dialog>
  );
}
