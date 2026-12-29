/** How the player likes to play. Kept apart from progress, so starting fresh leaves it alone. */
import { z } from "zod";
import { create } from "zustand";

const KEY = "hot-chocolae-settings";
/** Sound and offline play used to live in here. */
const OLD_KEY = "hot-chocolae";

export const TEXT_SPEEDS = ["slow", "normal", "instant"] as const;
export type TextSpeed = (typeof TEXT_SPEEDS)[number];

export const STICKS = ["pad", "joystick"] as const;
export const SIDES = ["left", "right"] as const;

export const NAME_MAX = 16;

const volume = z.number().min(0).max(1);

// Every setting falls back by itself, so one bad value never loses the rest.
const settingsSchema = z.object({
  muted: z.boolean().catch(true),
  music: volume.catch(0.7),
  effects: volume.catch(0.7),
  /** Never ask the AI. */
  offlineOnly: z.boolean().catch(false),
  textSpeed: z.enum(TEXT_SPEEDS).catch("normal"),
  reduceMotion: z.boolean().catch(false),
  largeText: z.boolean().catch(false),
  highContrast: z.boolean().catch(false),
  /** How to walk on a touch screen, and under which thumb. */
  stick: z.enum(STICKS).catch("pad"),
  stickSide: z.enum(SIDES).catch("left"),
  /** Leave the snowman dressed overnight. */
  keepSnowman: z.boolean().catch(true),
  /** What the villagers call the player. Never sent anywhere, and never part of a save code. */
  name: z.string().max(NAME_MAX).catch(""),
});

export type Settings = z.infer<typeof settingsSchema>;

interface SettingsState extends Settings {
  load: () => void;
  change: (changes: Partial<Settings>) => void;
}

function read(key: string): object | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return typeof stored === "object" ? stored : null;
  } catch {
    return null; // storage is blocked or damaged: use the defaults
  }
}

function write(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Private browsing or a full disk. The settings last until the page closes.
  }
}

export const useSettings = create<SettingsState>()((set, get) => ({
  ...settingsSchema.parse({}),

  load: () => {
    const stored = read(KEY);
    // The first time, follow the device and carry over any older choices.
    const settings = settingsSchema.parse(
      stored ?? { ...read(OLD_KEY), reduceMotion: matchMedia("(prefers-reduced-motion: reduce)").matches },
    );
    if (!stored) write(settings);
    set(settings);
  },

  change: (changes) => {
    set(changes);
    write(settingsSchema.parse(get()));
  },
}));
