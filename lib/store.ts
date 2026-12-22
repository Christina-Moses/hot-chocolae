import { create } from "zustand";
import { PLACES, VILLAGERS } from "@/game/map";
import { askChat, askJudge } from "./aiClient";
import { HISTORY_MAX, type ChatRequest } from "./aiContract";
import { TIME_SLOTS, type TimeSlot } from "./content/types";
import { getLevel, isChristmasEve, targetPlace } from "./levels";
import {
  GOSSIP_SPILL, gossipTopic, judge, offlineChat, spillFor,
  type Clue, type Judgement, type Mood,
} from "./offline";
import { makeProfile, newSeed } from "./profile";
import { EMPTY_SAVE, loadSave, writeSave, type Save } from "./storage";

export const MESSAGES_PER_CHAT = 3;
export const SPILL_MAX = 100;
export const EGG_TOTAL = 7;
/** The id the village uses for whoever the player is shopping for. */
export const TARGET_ID = "target";

export type Screen = "title" | "village" | "spilled" | "unwrapping" | "results";
export type Panel = "intro" | "chat" | "villager" | "journal" | "market" | "gathering" | "story";
export type Mark = "real" | "herring";

/** What the player could interact with right now. */
export interface Nearby {
  id: string;
  name: string;
  action: string;
}

export interface Hint {
  id: string;
  text: string;
  isHerring: boolean;
  day: number;
  slot: TimeSlot;
  source: string;
  mark: Mark | null;
}

export interface Run {
  seed: number;
  levelId: string;
  day: number;
  slot: TimeSlot;
  christmas: boolean;
  /** 0-100. The mug overflows at 100. */
  spill: number;
  hints: Hint[];
  /** Lines the target has already said. */
  heard: string[];
  /** The latest messages, oldest first, so the AI remembers earlier chats. */
  history: ChatRequest["history"];
  /** Villagers who have already shared what they know. */
  gossiped: string[];
}

interface Chat {
  messagesLeft: number;
  playerLine: string | null;
  /** Null before the first reply, and while waiting for one. */
  reply: string | null;
  waiting: boolean;
  mood: Mood;
  /** The latest reply was a new hint. */
  foundHint: boolean;
  /** Any reply in this conversation was. */
  hinted: boolean;
}

interface VillagerTalk {
  id: string;
  line: string;
  /** True once gossip has been shared, which uses up the time slot. */
  gossiped: boolean;
}

export interface Outcome extends Judgement {
  giftId: string;
  previousBest: number;
}

interface GameState {
  /** True once the village has been drawn for the first time. */
  ready: boolean;
  screen: Screen;
  panel: Panel | null;
  run: Run | null;
  chat: Chat | null;
  villager: VillagerTalk | null;
  outcome: Outcome | null;
  /** The last answer came from the offline engine. */
  offline: boolean;
  save: Save;
  nearby: Nearby | null;
  /** A place's line, shown until the player walks away. */
  message: string | null;

  setReady: (ready: boolean) => void;
  loadSaved: () => void;
  setNearby: (nearby: Nearby | null) => void;
  startRun: (levelId: string) => void;
  goToTitle: () => void;
  interact: () => void;
  closePanel: () => void;
  toggleJournal: () => void;
  sendMessage: (text: string) => Promise<void>;
  leaveChat: () => void;
  gossip: () => void;
  leaveVillager: () => void;
  wait: () => void;
  markHint: (id: string, mark: Mark) => void;
  giveGift: (giftId: string, note: string) => Promise<void>;
  showResults: () => void;
  openStory: () => void;
  toggleMute: () => void;
  toggleOfflineOnly: () => void;
}

function nextSlot(run: Run): Run {
  const later = TIME_SLOTS[TIME_SLOTS.indexOf(run.slot) + 1];
  if (later) return { ...run, slot: later };
  const day = run.day + 1;
  return { ...run, day, slot: "morning", christmas: day > getLevel(run.levelId).days };
}

function withClue(run: Run, clue: Clue, source: string): Run {
  if (run.hints.some((hint) => hint.id === clue.interestId)) return run;
  const hint: Hint = {
    id: clue.interestId,
    text: clue.text,
    isHerring: clue.isHerring,
    day: run.day,
    slot: run.slot,
    source,
    mark: null,
  };
  return { ...run, hints: [...run.hints, hint] };
}

const withSpill = (run: Run, amount: number): Run => ({
  ...run,
  spill: Math.min(SPILL_MAX, run.spill + amount),
});

/** Time moves on after a conversation, unless the secret is already out. */
function endSlot(run: Run): Partial<GameState> {
  const cleared = { panel: null, chat: null, villager: null, message: null };
  if (run.spill >= SPILL_MAX) return { ...cleared, screen: "spilled" };
  const next = nextSlot(run);
  const isEve = isChristmasEve(getLevel(next.levelId), next.day, next.slot);
  return { ...cleared, run: next, panel: isEve ? "gathering" : null };
}

/** Shared between the Phaser scene (via getState) and the React overlay (via the hook). */
export const useGameStore = create<GameState>()((set, get) => ({
  ready: false,
  screen: "title",
  panel: null,
  run: null,
  chat: null,
  villager: null,
  outcome: null,
  offline: false,
  save: EMPTY_SAVE,
  nearby: null,
  message: null,

  setReady: (ready) => set({ ready }),
  loadSaved: () => set({ save: loadSave() }),
  setNearby: (nearby) => set({ nearby, message: null }),

  startRun: (levelId) =>
    set((state) => ({
      screen: "village",
      panel: "intro",
      chat: null,
      villager: null,
      outcome: null,
      message: null,
      run: {
        seed: newSeed(getLevel(levelId), state.run?.levelId === levelId ? state.run.seed : null),
        levelId,
        day: 1,
        slot: "morning",
        christmas: false,
        spill: 0,
        hints: [],
        heard: [],
        history: [],
        gossiped: [],
      },
    })),

  goToTitle: () => set({ screen: "title", panel: null }),

  interact: () => {
    const { screen, panel, run, nearby } = get();
    if (screen !== "village" || panel || !run || !nearby) return;

    if (nearby.id === TARGET_ID) {
      set({
        panel: "chat",
        message: null,
        chat: { messagesLeft: MESSAGES_PER_CHAT, playerLine: null, reply: null, waiting: false, mood: "happy", foundHint: false, hinted: false },
      });
      return;
    }
    if (nearby.id === "market") {
      set({ panel: "market", message: null });
      return;
    }
    const villager = VILLAGERS.find((v) => v.id === nearby.id);
    if (villager) {
      const level = getLevel(run.levelId);
      const where = PLACES.find((p) => p.id === targetPlace(level, run.day, run.slot));
      const line = run.christmas
        ? villager.christmasLine
        : `${villager.line} ${villager.sighting.replace("{name}", level.name).replace("{place}", where?.sighting ?? "")}`;
      set({ panel: "villager", message: null, villager: { id: villager.id, line, gossiped: false } });
      return;
    }
    set({ message: PLACES.find((place) => place.id === nearby.id)?.line ?? null });
  },

  closePanel: () => set({ panel: null }),

  toggleJournal: () => {
    const { screen, panel } = get();
    if (screen !== "village") return;
    if (panel === null) set({ panel: "journal" });
    else if (panel === "journal") set({ panel: null });
  },

  sendMessage: async (text) => {
    const { run, chat, save } = get();
    const message = text.trim();
    if (!run || !chat || !message || chat.waiting || chat.messagesLeft === 0 || run.spill >= SPILL_MAX) return;
    const level = getLevel(run.levelId);
    const messagesLeft = chat.messagesLeft - 1;
    const waiting: Chat = { ...chat, messagesLeft, playerLine: message, reply: null, waiting: true, foundHint: false };
    set({ chat: waiting });

    const place = targetPlace(level, run.day, run.slot);
    const known = run.hints.map((hint) => hint.id);
    const fromAi = save.offlineOnly
      ? null
      : await askChat({
          seed: run.seed,
          level: level.id,
          place,
          timeOfDay: run.slot,
          day: run.day,
          history: run.history,
          message,
          known,
          hintedThisChat: chat.hinted,
        });
    // The answer is only for the conversation that asked.
    if (get().chat !== waiting) return;
    const answer =
      fromAi ??
      offlineChat(message, {
        level,
        profile: makeProfile(run.seed, level),
        place,
        known,
        heard: run.heard,
        hintedThisChat: chat.hinted,
        random: Math.random,
      });

    let next: Run = withSpill(run, spillFor(answer.directness, level));
    next = {
      ...next,
      heard: [...next.heard, answer.reply],
      history: [
        ...next.history,
        { from: "player" as const, text: message },
        { from: "target" as const, text: answer.reply },
      ].slice(-HISTORY_MAX),
    };
    if (answer.clue) next = withClue(next, answer.clue, level.name);
    const foundHint = next.hints.length > run.hints.length;
    set({
      run: next,
      offline: fromAi === null,
      chat: {
        messagesLeft,
        playerLine: message,
        reply: answer.reply,
        waiting: false,
        mood: answer.mood,
        foundHint,
        hinted: chat.hinted || foundHint,
      },
    });
  },

  leaveChat: () => {
    const { run, chat } = get();
    if (!run || !chat || chat.waiting) return;
    // Changing your mind before saying anything costs nothing.
    set(chat.messagesLeft === MESSAGES_PER_CHAT ? { panel: null, chat: null } : endSlot(run));
  },

  gossip: () => {
    const { run, villager } = get();
    if (!run || !villager || run.christmas || run.gossiped.includes(villager.id)) return;
    const level = getLevel(run.levelId);
    const topic = gossipTopic(makeProfile(run.seed, level), run.hints.map((hint) => hint.id), Math.random);
    if (!topic) {
      set({ villager: { ...villager, line: `“You already know ${level.name} better than I do!”` } });
      return;
    }
    const teller = VILLAGERS.find((v) => v.id === villager.id)?.name ?? "A villager";
    const clue: Clue = { text: topic.clue, interestId: topic.id, isHerring: false };
    const next = withClue(withSpill(run, GOSSIP_SPILL), clue, teller);
    set({
      run: { ...next, gossiped: [...next.gossiped, villager.id] },
      villager: { ...villager, line: `“${topic.gossip}”`, gossiped: true },
    });
  },

  leaveVillager: () => {
    const { run, villager } = get();
    if (!run || !villager) return;
    set(villager.gossiped ? endSlot(run) : { panel: null, villager: null });
  },

  wait: () => {
    const { run, screen, panel } = get();
    if (run && !run.christmas && screen === "village" && !panel) set(endSlot(run));
  },

  markHint: (id, mark) =>
    set(({ run }) => ({
      run: run && {
        ...run,
        hints: run.hints.map((hint) =>
          hint.id === id ? { ...hint, mark: hint.mark === mark ? null : mark } : hint,
        ),
      },
    })),

  giveGift: async (giftId, note) => {
    const { run, screen } = get();
    if (!run?.christmas || screen !== "village") return;
    const level = getLevel(run.levelId);
    const gift = level.gifts.find((g) => g.id === giftId);
    if (!gift || gift.price > level.budget) return;
    // The box is shown while the verdict is on its way.
    set({ screen: "unwrapping", panel: null, outcome: null });
    const fromAi = get().save.offlineOnly
      ? null
      : await askJudge({ seed: run.seed, level: level.id, giftId, note });
    if (get().run !== run || get().screen !== "unwrapping") return;
    const judgement = fromAi ?? judge(level, makeProfile(run.seed, level), gift, note);
    const { save } = get();
    const previousBest = save.best[level.id] ?? 0;
    const nextSave = {
      ...save,
      best: { ...save.best, [level.id]: Math.max(previousBest, judgement.hearts) },
    };
    writeSave(nextSave);
    set({
      offline: fromAi === null,
      save: nextSave,
      outcome: { ...judgement, giftId, previousBest },
    });
  },

  showResults: () => set({ screen: "results" }),

  // Opens over the village or the title screen. closePanel returns to either.
  openStory: () => set({ panel: "story" }),

  toggleOfflineOnly: () => {
    const save = { ...get().save, offlineOnly: !get().save.offlineOnly };
    writeSave(save);
    set({ save });
  },

  toggleMute: () => {
    const save = { ...get().save, muted: !get().save.muted };
    writeSave(save);
    set({ save });
  },
}));
