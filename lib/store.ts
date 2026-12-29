import { create } from "zustand";
import type { IconName } from "@/game/art/icons";
import { areaAt, doorstepOf, placesOn, PLAYER_START, roomBehind, VILLAGERS, type PlaceId, type Point } from "@/game/map";
import { ROOMS, roomSpot, type RoomId } from "@/game/rooms";
import { aiIsResting, askChat, askJudge } from "./aiClient";
import { HISTORY_MAX } from "./aiContract";
import { MESSAGES_PER_CHAT } from "./config";
import { TIME_SLOTS } from "./content/types";
import { EGG_TOTAL, EGGS, eggsFound, explore, withTold, type EggId } from "./eggs";
import { answerChoice, makeChoices, type Choice, type GuideContext, type Thread } from "./guide";
import { getLevel, isChristmasEve, targetPlace, VILLAGE } from "./levels";
import {
  gossipSpill, judge, namesUsual, offlineChat, spillFor,
  type ChatReply, type Clue, type Judgement, type Mood,
} from "./offline";
import { earnsMidnight, recipeIsWhole, scrapAt, SPILL_MAX, withSpill } from "./recipe";
import { hiddenAt, remember, type MemoryId } from "./memories";
import { makeProfile, newSeed } from "./profile";
import { newRun, type Jotting, type Mark, type Note, type Notice, type Run, type Sort } from "./run";
import { clearGames, loadGames, NO_GAMES, readCode, writeCode, writeGame, type Games } from "./saves";
import { RECIPE_ASIDE, VILLAGER_TALK, type VillagerId } from "./content/villagers";
import { cracksToday, landOnIce, SHIVERS } from "./ice";
import { hearCarols } from "./carols";
import { SINGERS_ID } from "./singers";
import { eventOn } from "./events";
import { befriend, isFriend, postcardArrived, withTalk } from "./friends";
import { hintFrom, hintsGiven, nextHint } from "./gossip";
import { playRecord } from "./record";
import { actInRoom, lookAt } from "./roomActions";
import { useSettings } from "./settings";
import { CATALOG_MAX, isInCatalog, outfitKey, snowmanNow, type Outfit } from "./snowman";
import { playSound } from "./sounds";
import { isPrivate, thingAt } from "./things";
import { doorOpens, walkIn } from "./visits";
import { withWrapping, type Wrap } from "./wrapping";
import { EMPTY_SAVE, loadSave, mergeProgress, progressSchema, writeSave, type Save } from "./storage";

export { SPILL_MAX };
/** Even an instant reply takes a moment to type. */
const TYPING_MS = 700;
/** The id the village uses for whoever the player is shopping for. */
export const TARGET_ID = "target";

export type Screen = "title" | "village" | "spilled" | "unwrapping" | "midnight" | "results";
export type Panel = "prologue" | "chat" | "villager" | "journal" | "market" | "gathering" | "story" | "reading" | "settings" | "menu" | "bed" | "memory" | "picks" | "postcard" | "recipe" | "wrapping" | "snowman";

/** What the player could interact with right now. */
export interface Nearby {
  id: string;
  name: string;
  action: string;
  /** Somebody's belongings, by the perch they sit on. */
  perch?: string;
}

export interface ToastMessage {
  title: string;
  text: string;
  icon: IconName;
}

interface Chat {
  messagesLeft: number;
  playerLine: string | null;
  /** Null before the first reply, and while waiting for one. */
  reply: string | null;
  waiting: boolean;
  mood: Mood;
  /** What the latest reply gave away. Never shown as such. */
  clue: Clue | null;
  /** Any reply in this conversation gave away something new. */
  hinted: boolean;
  /** The real interest they opened up about, if any. */
  revealed: string | null;
  /** What the player could say next. */
  choices: Choice[];
  /** Whether the AI is there to answer the player's own words. */
  canType: boolean;
}

interface Conversation {
  id: VillagerId;
  /** Said first, by name. Kept apart, because a name is never written down. */
  hello: string | null;
  line: string;
  clue: Clue | null;
  /** True once gossip has been shared, which uses up the time slot. */
  gossiped: boolean;
}

export interface Outcome extends Judgement {
  giftId: string;
  previousBest: number;
}

/** What came of a save code. A slot number means a game now waits there. */
export type ImportResult = "unreadable" | "full" | "progress" | number;

interface GameState {
  /** True once the village has been drawn for the first time. */
  ready: boolean;
  screen: Screen;
  panel: Panel | null;
  /** The room the player is in. Null out in the village. */
  room: RoomId | null;
  /** The part of the village the player is in, or was last in. */
  area: string;
  /** A place just walked into, for its banner. The number tells one arrival from the next. */
  arrival: { text: string; id: number } | null;
  /** Whoever lives here is in the room, and can see what the player looks at. */
  watched: boolean;
  run: Run | null;
  chat: Chat | null;
  villager: Conversation | null;
  outcome: Outcome | null;
  /** How the gift was wrapped, if it was. */
  wrap: Wrap | null;
  /** The last answer came from the offline engine. */
  offline: boolean;
  save: Save;
  games: Games;
  /** The slot this run is saved in. Null on the title screen. */
  saveSlot: number | null;
  nearby: Nearby | null;
  /** A place's line, shown until the player walks away. */
  message: string | null;
  /** The part of the message worth writing down, if any. */
  jotting: Jotting | null;
  /** What the player is looking at, ready to be pinned in the scrapbook. */
  noticing: Notice | null;
  /** The memory being told, and how it ends. */
  memory: { id: MemoryId; ending: Jotting } | null;
  /** How often the player has used the nearby spot without leaving it. */
  timesInARow: number;
  toast: ToastMessage | null;

  setReady: (ready: boolean) => void;
  loadSaved: () => void;
  setNearby: (nearby: Nearby | null) => void;
  setWatched: (watched: boolean) => void;
  setArea: (area: string) => void;
  clearArrival: () => void;
  /** Starts again in the same save slot, unless told which one to use. */
  startRun: (levelId: string, saveSlot?: number) => void;
  continueRun: (saveSlot: number) => void;
  deleteGame: (saveSlot: number) => void;
  /** Everything needed to carry on elsewhere. Without a slot, it holds only hearts and secrets. */
  exportCode: (saveSlot: number | null) => Promise<string>;
  importCode: (code: string) => Promise<ImportResult>;
  goToTitle: () => void;
  interact: () => void;
  leaveRoom: () => void;
  /** Sleeps through the next part of the day, or the rest of it. */
  sleep: (untilMorning: boolean) => void;
  closePanel: () => void;
  toggleJournal: () => void;
  /** Says one of the offered replies. */
  choose: (choice: Choice) => Promise<void>;
  /** Says something in the player's own words. */
  sendMessage: (text: string) => Promise<void>;
  leaveChat: () => void;
  gossip: () => void;
  /** Hands over a cookie, which wins a villager over. */
  giveCookie: () => void;
  /** Posts a card, which arrives in the morning. */
  sendPostcard: (villagerId: string) => void;
  leaveVillager: () => void;
  wait: () => void;
  /** Writes something down, or rubs it out again. */
  jot: (jotting: Jotting) => void;
  markNote: (note: Note, mark: Mark) => void;
  /** Pins a sketch in the scrapbook, or peels it off again. */
  notice: (thing: Notice) => void;
  sortSticker: (id: string, sort: Sort) => void;
  /** Buys the gift, or swaps it for another. */
  buyGift: (giftId: string, note: string) => void;
  /** Gives what was bought, wrapped or just as it is. */
  giveGift: (wrap: Wrap | null) => Promise<void>;
  showResults: () => void;
  openStory: () => void;
  openReading: () => void;
  markStorySeen: () => void;
  openSettings: () => void;
  /** Forgets all progress, and goes back to the title screen. */
  startFresh: () => void;
  /** Grandma's recipe, cooked at last. */
  cook: () => void;
  toggleMarshmallow: () => void;
  toggleDevUnlock: () => void;
  /** The player has skated enough laps of the pond. */
  finishLaps: () => void;
  /** Comes down on the pond, and says how bad it is: 1, 2, or 3 for in. */
  jumpOnIce: (at: Point) => number;
  climbOut: () => void;
  dressSnowman: (outfit: Outfit) => void;
  /** Keeps what he is wearing in the Snowman Catalog. */
  saveOutfit: () => void;
  removeOutfit: (outfit: Outfit) => void;
  clearToast: () => void;
}

function nextSlot(run: Run): Run {
  const later = TIME_SLOTS[TIME_SLOTS.indexOf(run.slot) + 1];
  if (later) return { ...run, slot: later, skating: false };
  const day = run.day + 1;
  const christmas = day > getLevel(run.levelId).days;
  // Nobody spends Christmas shivering.
  return { ...run, day, slot: "morning", skating: false, christmas, cold: run.cold && !christmas };
}

const sameNote = (a: Jotting, b: Jotting) => a.text === b.text && a.source === b.source;

/** A line from someone, ready to be written down. */
export const lineToJot = (text: string, source: string, clue: Clue | null): Jotting => ({
  text, source, topicId: clue?.interestId ?? null, isHerring: clue?.isHerring ?? false,
});

/** Said when the marshmallow on the mug has just caught something. */
const caught = (before: Run, after: Run): { toast?: ToastMessage } =>
  after.lidSpent === before.lidSpent ? {} : { toast: { title: "Plop!", text: "The marshmallow caught that one. There’s only the one marshmallow.", icon: "mug" } };

/** How the pond is today, after one, two and three jumps. */
const ICE_LINES = [
  "There’s a thin crack in it now. It creaks, a little less politely.",
  "Cracks run all the way across. It’s holding, but it’s thinking about it.",
  "There’s a hole in it the shape of somebody in a hurry. It’ll have frozen over by morning.",
];

let arrivals = 0;
/** Walks into a room, or back out of one. */
const arriveIn = (room: RoomId): Pick<GameState, "room" | "arrival"> => ({ room, arrival: { text: ROOMS[room].name, id: ++arrivals } });
const arriveOutside = (from: RoomId): Pick<GameState, "room" | "area" | "arrival"> => {
  const { x, y } = doorstepOf(from);
  const area = areaAt(x, y);
  return { room: null, area, arrival: { text: `${VILLAGE} · ${area}`, id: ++arrivals } };
};

/** Time moves on after a conversation or a visit, unless the secret is already out. */
function endSlot(run: Run, next = nextSlot(run), isLeaving = false): Partial<GameState> {
  const cleared = { panel: null, chat: null, villager: null, message: null, jotting: null, noticing: null };
  if (run.spill >= SPILL_MAX) return { ...cleared, room: null, screen: "spilled" };
  // Everyone gathers at the big tree, wherever they were.
  const isEve = isChristmasEve(getLevel(next.levelId), next.day, next.slot);
  const { room } = useGameStore.getState();
  if (isEve) return { ...cleared, run: { ...next, visit: null }, room: null, panel: "gathering" };
  // Nobody is still in somebody else's home by the morning.
  if (room && (isLeaving || isPrivate(room))) return { ...cleared, run: { ...next, visit: null }, ...arriveOutside(room) };
  // Staying on indoors: this moment is what the visit costs.
  return { ...cleared, run: { ...next, visit: next.visit && { ...next.visit, paid: true } } };
}

/** Records an egg. It is only announced the first time ever. */
function withEgg(run: Run, save: Save, id: EggId): Pick<GameState, "run" | "save"> & { toast?: ToastMessage } {
  const nextRun = run.eggs.includes(id) ? run : { ...run, eggs: [...run.eggs, id] };
  if (save.eggs.includes(id)) return { run: nextRun, save };
  const nextSave = { ...save, eggs: [...save.eggs, id] };
  writeSave(nextSave);
  return {
    run: nextRun,
    save: nextSave,
    toast: { title: `Egg found: ${EGGS[id].name}`, text: `That’s ${eggsFound(nextSave).length} of ${EGG_TOTAL}.`, icon: "egg" },
  };
}

function guideContext(run: Run, place: PlaceId, revealed: string | null, isFirst: boolean): GuideContext {
  const level = getLevel(run.levelId);
  return {
    level,
    profile: makeProfile(run.seed, level),
    place,
    known: run.told,
    heard: run.heard,
    thread: run.thread,
    revealed,
    isFirst,
    readMenu: run.readMenu,
    warmedUp: run.warmedUp,
    random: Math.random,
  };
}

/** What a villager says when the player walks up: something new every day, and whoever they have seen. */
function greet(run: Run, id: VillagerId, save: Save): Pick<GameState, "run" | "villager"> {
  const talk = VILLAGER_TALK[id];
  const { name } = useSettings.getState();
  const hello = save.marshmallow && name && (run.christmas || run.talks[id]) ? talk.hello.replaceAll("{you}", () => name) : null;
  const says = (line: string) => ({ id, hello, line, clue: null, gossiped: false });
  if (run.christmas) return { run, villager: says(talk.christmasLine) };
  const level = getLevel(run.levelId);
  const before = run.talks[id];
  const isPosted = before !== undefined && postcardArrived(run, id) && !run.friends.includes(id);
  const life = talk.life[(before?.times ?? 0) % talk.life.length];
  const event = eventOn(level, run.day);
  const remembers = id === "bram" && before !== undefined && !run.heardOfRecipe && !save.recipe;
  const news = !before ? talk.intro : remembers ? RECIPE_ASIDE : isPosted ? talk.postcardLine : before.last !== run.day && event ? talk.events[event] : life;
  const where = placesOn(run.levelId).find((place) => place.id === targetPlace(level, run.day, run.slot));
  const seen = (where ? talk.sighting : talk.awayLine).replace("{name}", level.name).replace("{place}", where?.sighting ?? "");
  const met = withTalk(isPosted ? befriend(run, id) : run, id);
  return { run: remembers ? { ...met, heardOfRecipe: true } : met, villager: says(`${news} ${seen}`) };
}

const canType = () => !useSettings.getState().offlineOnly && !aiIsResting();

function newChat(run: Run, place: PlaceId): Chat {
  return {
    messagesLeft: MESSAGES_PER_CHAT, playerLine: null, reply: null, waiting: false, mood: "happy",
    clue: null, hinted: false, revealed: null,
    choices: makeChoices(guideContext(run, place, null, true)),
    canType: canType(),
  };
}

/** Shows what the player said, and that an answer is on its way. */
const listening = (chat: Chat, playerLine: string): Chat => ({
  ...chat, messagesLeft: chat.messagesLeft - 1, playerLine, reply: null, waiting: true, clue: null,
});

const pause = () => new Promise<void>((resolve) => setTimeout(resolve, TYPING_MS));

interface Turn {
  place: PlaceId;
  /** The chat as it was while waiting. */
  waiting: Chat;
  text: string;
  answer: ChatReply;
  thread: Thread | null;
  warmedUp: boolean;
}

/** Everything that follows from an answer: spill, journal, eggs and what can be said next. */
function finishTurn(run: Run, save: Save, turn: Turn): Partial<GameState> {
  const { place, waiting, text, answer, thread, warmedUp } = turn;
  const level = getLevel(run.levelId);
  const justWarmedUp = warmedUp && !run.warmedUp;
  // Getting the order right is a kindness, not a question.
  const directness = justWarmedUp ? 0 : answer.directness;
  let next: Run = {
    ...withSpill(run, spillFor(directness, level, run.skating), save),
    warmedUp,
    thread,
    heard: [...run.heard, text, answer.reply],
    history: [
      ...run.history,
      { from: "player" as const, text },
      { from: "target" as const, text: answer.reply },
    ].slice(-HISTORY_MAX),
  };
  if (answer.clue) next = withTold(next, answer.clue.interestId);
  const isNews = next.told.length > run.told.length;
  const revealed = isNews && answer.clue && !answer.clue.isHerring ? answer.clue.interestId : waiting.revealed;
  const egg: EggId | null = justWarmedUp ? "order" : directness === 1 ? "hypothetical" : null;
  const stillTyping = canType();
  return {
    ...(egg ? withEgg(next, save, egg) : { run: next, ...caught(run, next) }),
    offline: !stillTyping,
    chat: {
      ...waiting,
      reply: answer.reply,
      waiting: false,
      mood: answer.mood,
      clue: answer.clue,
      hinted: waiting.hinted || isNews,
      revealed,
      choices: waiting.messagesLeft > 0 ? makeChoices(guideContext(next, place, revealed, false)) : [],
      canType: stillTyping,
    },
  };
}

/** Shared between the Phaser scene (via getState) and the React overlay (via the hook). */
export const useGameStore = create<GameState>()((set, get) => ({
  ready: false,
  screen: "title",
  panel: null,
  room: null,
  area: areaAt(PLAYER_START.x, PLAYER_START.y),
  arrival: null,
  watched: false,
  run: null,
  chat: null,
  villager: null,
  outcome: null,
  wrap: null,
  offline: false,
  save: EMPTY_SAVE,
  games: NO_GAMES,
  saveSlot: null,
  nearby: null,
  message: null,
  jotting: null,
  noticing: null,
  memory: null,
  timesInARow: 0,
  toast: null,

  setReady: (ready) => set({ ready }),
  loadSaved: () => {
    useSettings.getState().load(); // first, while any older choices are still in the save
    set({ save: loadSave(), games: loadGames() });
  },
  setWatched: (watched) => set({ watched }),
  setArea: (area) => set({ area }),
  clearArrival: () => set({ arrival: null }),
  setNearby: (nearby) =>
    set(({ run }) => ({
      nearby, message: null, jotting: null, noticing: null, timesInARow: 0,
      ...(run && nearby?.id === TARGET_ID && run.foundOn !== run.day ? { run: { ...run, foundOn: run.day } } : {}),
    })),

  startRun: (levelId, saveSlot = get().saveSlot ?? Math.max(0, get().games.indexOf(null))) =>
    set((state) => ({
      saveSlot,
      screen: "village",
      panel: "prologue",
      room: null,
      arrival: null,
      chat: null,
      villager: null,
      outcome: null,
      message: null,
      run: newRun(levelId, newSeed(getLevel(levelId), state.run?.levelId === levelId ? state.run.seed : null)),
    })),

  continueRun: (saveSlot) => {
    const { games, screen } = get();
    const run = games[saveSlot]?.run;
    if (!run || screen !== "title") return;
    const isEve = isChristmasEve(getLevel(run.levelId), run.day, run.slot);
    set({
      // Saved halfway through a visit, which carries on.
      ...(run.visit ? arriveIn(run.visit.room) : { room: null, arrival: null }),
      screen: "village", saveSlot, run, panel: isEve ? "gathering" : null,
      chat: null, villager: null, outcome: null, message: null,
    });
  },

  deleteGame: (saveSlot) => set({ games: writeGame(saveSlot, null) }),

  exportCode: (saveSlot) => {
    const { save, games } = get();
    const run = saveSlot === null ? null : (games[saveSlot]?.run ?? null);
    return writeCode({ progress: progressSchema.parse(save), run });
  },

  importCode: async (code) => {
    const found = await readCode(code);
    if (!found) return "unreadable";
    const { progress, run } = found;
    const games = loadGames();
    // Bringing the same game back updates it, rather than filling another slot.
    const same = games.findIndex((game) => run && game?.run.seed === run.seed && game.run.levelId === run.levelId);
    const free = same >= 0 && same !== get().saveSlot ? same : games.indexOf(null);
    if (run && free < 0) return "full";
    const save = mergeProgress(get().save, progress);
    writeSave(save);
    set({ save });
    if (!run) return "progress";
    set({ games: writeGame(free, { run, savedAt: Date.now() }) });
    return free;
  },

  goToTitle: () => set({ screen: "title", room: null, arrival: null, panel: null, chat: null, villager: null, message: null, saveSlot: null }),

  interact: () => {
    const { screen, panel, room, run, nearby, save } = get();
    if (screen !== "village" || panel || !run || !nearby) return;

    const thing = nearby.perch && thingAt(run, nearby.perch);
    if (thing) {
      // Pressing again while it is on show pins it.
      const { noticing, watched, notice } = get();
      if (noticing && !(watched && isPrivate(room))) {
        if (!run.stickers.some(({ id }) => id === noticing.id)) notice(noticing);
        return;
      }
      const seen = lookAt(thing, nearby.perch ?? "", run, get().timesInARow, room, get().watched, save);
      set({ ...caught(run, seen.run) });
      set(seen.run.spill >= SPILL_MAX ? { ...seen, message: null, room: null, screen: "spilled" } : seen);
      return;
    }
    const hidden = hiddenAt(nearby.id, run, save);
    if (hidden && get().timesInARow + 1 >= hidden.looks) {
      const { id } = hidden;
      const { run: next, jotting } = remember(run, id);
      const kept = { ...save, memories: [...save.memories, id] };
      writeSave(kept);
      playSound("chime");
      set({ panel: "memory", memory: { id, ending: jotting }, message: null, run: next, save: kept });
      return;
    }
    const scrap = scrapAt(nearby.id, run, save);
    if (scrap && get().timesInARow + 1 >= scrap.looks) {
      const kept = { ...save, scraps: [...save.scraps, scrap.id] };
      writeSave(kept);
      playSound("rustle");
      set({ run: { ...run }, save: kept, message: null, timesInARow: 0, toast: { title: "A torn scrap", text: scrap.found, icon: "scrap" } });
      return;
    }
    if (nearby.id === "stove" && recipeIsWhole(save)) {
      set({ panel: "recipe", message: null });
      return;
    }
    const spot = room && roomSpot(room, nearby.id);
    if (spot) {
      const found = actInRoom(spot, run, get().timesInARow);
      if (found) {
        const { sound, ...changes } = found;
        if (sound) playSound(sound);
        const hint = hidden?.hint ?? scrap?.hint;
        set(hint && changes.message ? { ...changes, message: `${changes.message} ${hint}` } : changes);
        return;
      }
    }
    const places = placesOn(run.levelId);
    const behind = room ? undefined : roomBehind(nearby.id, run.levelId);
    if (behind) {
      if (!doorOpens(behind, run)) {
        set({ message: places.find((place) => place.id === nearby.id)?.line ?? null });
        return;
      }
      playSound("creak", ...(ROOMS[behind].bell ? (["bell"] as const) : []));
      const warmsUp = run.cold && behind === "cafe";
      set({
        ...arriveIn(behind), run: { ...walkIn(run, behind), cold: run.cold && !warmsUp }, nearby: null, message: null, jotting: null, noticing: null,
        ...(warmsUp ? { toast: { title: "Warm again", text: "Somebody takes one look at you, and puts a very large cocoa in your hands.", icon: "mug" as const } } : {}),
      });
      return;
    }

    if (run.cold && !run.christmas) {
      const shiver = SHIVERS[nearby.id === TARGET_ID ? run.levelId : nearby.id];
      if (shiver) {
        set({ message: shiver });
        return;
      }
    }
    if (nearby.id === TARGET_ID) {
      const place = targetPlace(getLevel(run.levelId), run.day, run.slot);
      if (place) set({ panel: "chat", message: null, chat: newChat(run, place) });
      return;
    }
    if (nearby.id === "market") {
      set({ panel: "market", message: null });
      return;
    }
    const villager = VILLAGERS.find((v) => v.id === nearby.id);
    if (villager) {
      set({ panel: "villager", message: null, ...greet(run, villager.id, save) });
      return;
    }
    const timesInARow = get().timesInARow + 1;
    if (nearby.id === SINGERS_ID) {
      playSound("carol");
      set({ ...hearCarols(run, timesInARow - 1), timesInARow });
      return;
    }
    const discovery = explore(nearby.id, run, timesInARow, Math.random);
    if (discovery) {
      const { message, egg, jotting = null } = discovery;
      set({ message, jotting, timesInARow, ...(nearby.id === "snowman" ? { panel: "snowman" as const } : {}), ...(egg ? withEgg(discovery.run, save, egg) : { run: discovery.run }) });
      return;
    }
    const cracks = nearby.id === "pond" ? cracksToday(run).length : 0;
    set({ message: cracks ? ICE_LINES[cracks - 1] : places.find((place) => place.id === nearby.id)?.line ?? null });
  },

  leaveRoom: () => {
    const { room, run } = get();
    if (room === null) return;
    playSound("creak");
    set({
      ...(run && !run.visit?.paid ? endSlot(run, nextSlot(run), true) : { ...arriveOutside(room), run: run && { ...run, visit: null }, message: null, jotting: null, noticing: null }),
      nearby: null,
    });
  },

  sleep: (untilMorning) => {
    const { run, panel } = get();
    if (!run || run.christmas || panel !== "bed") return;
    let next = nextSlot(run);
    // Nobody sleeps through Christmas Eve.
    if (untilMorning && run.day < getLevel(run.levelId).days) while (next.slot !== "morning") next = nextSlot(next);
    set(endSlot(run, next));
  },

  closePanel: () => set({ panel: null }),

  toggleJournal: () => {
    const { screen, panel } = get();
    if (screen !== "village") return;
    if (panel === null) set({ panel: "journal" });
    else if (panel === "journal") set({ panel: null });
  },

  choose: async (choice) => {
    const { run, chat } = get();
    if (!run || !chat || chat.waiting || !chat.choices.includes(choice) || run.spill >= SPILL_MAX) return;
    const place = targetPlace(getLevel(run.levelId), run.day, run.slot);
    if (!place) return;
    const waiting = listening(chat, choice.text);
    set({ chat: waiting });
    await pause();
    // The answer is only for the conversation that asked.
    if (get().chat !== waiting) return;
    const answer = answerChoice(choice, guideContext(run, place, chat.revealed, chat.playerLine === null));
    const { thread, warmedUp } = answer;
    set(finishTurn(run, get().save, { place, waiting, text: choice.text, answer, thread, warmedUp }));
  },

  sendMessage: async (text) => {
    const { run, chat } = get();
    const message = text.trim();
    if (!run || !chat || !message || chat.waiting || chat.messagesLeft === 0 || run.spill >= SPILL_MAX) return;
    const level = getLevel(run.levelId);
    const place = targetPlace(level, run.day, run.slot);
    if (!place) return;
    // The order only counts for someone who has read it on the board.
    const justWarmedUp = !run.warmedUp && run.readMenu && namesUsual(message, level);
    const warmedUp = run.warmedUp || justWarmedUp;
    const waiting = listening(chat, message);
    set({ chat: waiting });

    const known = run.told;
    const asking = useSettings.getState().offlineOnly
      ? null
      : askChat({
          seed: run.seed,
          level: level.id,
          place,
          timeOfDay: run.slot,
          day: run.day,
          history: run.history,
          message,
          known,
          hintedThisChat: chat.hinted,
          skating: run.skating,
          warmedUp,
        });
    const [fromAi] = await Promise.all([asking, pause()]);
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
        warmedUp,
        justWarmedUp,
        random: Math.random,
      });
    set(finishTurn(run, get().save, { place, waiting, text: message, answer, thread: run.thread, warmedUp }));
  },

  leaveChat: () => {
    const { run, chat } = get();
    if (!run || !chat || chat.waiting) return;
    // Changing your mind before saying anything costs nothing.
    set(chat.messagesLeft === MESSAGES_PER_CHAT ? { panel: null, chat: null } : endSlot(run));
  },

  gossip: () => {
    const { run, villager, save } = get();
    if (!run || !villager || villager.gossiped || run.christmas || nextHint(run, villager.id, save.marshmallow) !== "ready") return;
    const level = getLevel(run.levelId);
    const { text, topicId, isHerring } = hintFrom(run, villager.id);
    const isVague = hintsGiven(run, villager.id) === 0;
    // Friends keep it to themselves.
    const spill = gossipSpill(level, isVague) * (save.marshmallow ? 0.5 : 1);
    const spilled = isFriend(run, villager.id) ? run : withSpill(run, Math.round(spill), save);
    // Something odd is not yet something known.
    const next = isVague ? spilled : withTold(spilled, topicId);
    set({
      ...caught(run, spilled),
      run: { ...next, gossiped: [...next.gossiped, villager.id] },
      villager: { ...villager, hello: null, line: text, clue: { text, interestId: topicId, isHerring }, gossiped: true },
    });
  },

  giveCookie: () => {
    const { run, villager } = get();
    if (!run || !villager || run.cookies === 0 || isFriend(run, villager.id)) return;
    playSound("chime");
    set({ run: { ...befriend(run, villager.id), cookies: run.cookies - 1 }, villager: { ...villager, hello: null, line: VILLAGER_TALK[villager.id].cookieLine, clue: null } });
  },

  sendPostcard: (villagerId) => {
    const { run, panel } = get();
    const person = VILLAGERS.find(({ id }) => id === villagerId);
    if (!run || panel !== "postcard" || !person) return;
    playSound("thump");
    set({
      run: { ...run, postcards: [...run.postcards, { to: villagerId, day: run.day }] },
      panel: null,
      toast: { title: "Thump!", text: `Stamped and in the bag. ${person.name} will have it by morning.`, icon: "stamp" },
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

  jot: (jotting) =>
    set(({ run }) => {
      if (!run) return {};
      const notes = run.notes.some((note) => sameNote(note, jotting))
        ? run.notes.filter((note) => !sameNote(note, jotting))
        : [...run.notes, { ...jotting, day: run.day, slot: run.slot }];
      if (notes.length > run.notes.length) playSound("noted");
      return { run: { ...run, notes } };
    }),

  markNote: (marked, mark) =>
    set(({ run }) => ({
      run: run && {
        ...run,
        notes: run.notes.map((note) =>
          sameNote(note, marked) ? { ...note, mark: note.mark === mark ? undefined : mark } : note,
        ),
      },
    })),

  notice: (thing) =>
    set(({ run }) => {
      if (!run) return {};
      const { id, name, text, source, topicId, isHerring } = thing;
      const stickers = run.stickers.some((sticker) => sticker.id === id)
        ? run.stickers.filter((sticker) => sticker.id !== id)
        : [...run.stickers, { id, name, text, source, topicId, isHerring, day: run.day, slot: run.slot }];
      if (stickers.length > run.stickers.length) playSound("noted");
      return { run: { ...run, stickers } };
    }),

  sortSticker: (id, sort) =>
    set(({ run }) => ({
      run: run && {
        ...run,
        stickers: run.stickers.map((sticker) =>
          sticker.id === id ? { ...sticker, sort: sticker.sort === sort ? undefined : sort } : sticker,
        ),
      },
    })),

  buyGift: (id, note) => {
    const { run, screen } = get();
    if (!run?.christmas || screen !== "village") return;
    const level = getLevel(run.levelId);
    if (!level.gifts.some((gift) => gift.id === id && gift.price <= level.budget)) return;
    playSound("coins");
    set({ run: { ...run, gift: { id, note } }, panel: null });
  },

  giveGift: async (wrap) => {
    const { run, screen } = get();
    if (!run?.christmas || !run.gift || screen !== "village") return;
    const level = getLevel(run.levelId);
    const { id: giftId, note } = run.gift;
    const gift = level.gifts.find((g) => g.id === giftId);
    if (!gift) return;
    // The box is shown while the verdict is on its way.
    set({ screen: "unwrapping", panel: null, outcome: null, wrap });
    const fromAi = useSettings.getState().offlineOnly
      ? null
      : await askJudge({ seed: run.seed, level: level.id, giftId, note });
    if (get().run !== run || get().screen !== "unwrapping") return;
    const profile = makeProfile(run.seed, level);
    const judgement = withWrapping(fromAi ?? judge(level, profile, gift, note), wrap, level.id, profile);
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

  showResults: () => {
    const { screen, run, outcome, save } = get();
    if (screen !== "unwrapping" || !run || !outcome || !earnsMidnight(save, run.levelId, outcome.hearts)) {
      set({ screen: "results" });
      return;
    }
    const seen = { ...save, midnight: true };
    writeSave(seen);
    set({ screen: "midnight", save: seen });
  },

  // Opens over the village or the title screen. closePanel returns to either.
  openStory: () => set({ panel: "story" }),
  openReading: () => set({ panel: "reading" }),

  markStorySeen: () => {
    if (get().save.storySeen) return;
    const save = { ...get().save, storySeen: true };
    writeSave(save);
    set({ save });
  },

  // Never on top of a conversation, which it would replace.
  openSettings: () => {
    const { screen, panel } = get();
    if (panel === null && (screen === "title" || screen === "village")) set({ panel: "settings" });
  },

  startFresh: () => {
    writeSave(EMPTY_SAVE);
    clearGames();
    set({
      games: NO_GAMES, saveSlot: null,
      save: EMPTY_SAVE, screen: "title", room: null, panel: null, run: null, outcome: null,
      toast: { title: "Fresh snow", text: "Not a footprint on it. Off you go.", icon: "snowflake" },
    });
  },

  cook: () => {
    const { save, panel } = get();
    if (panel !== "recipe" || !recipeIsWhole(save)) return;
    const next = { ...save, recipe: true, marshmallow: true };
    writeSave(next);
    playSound("ding");
    set({ save: next });
  },

  toggleMarshmallow: () => {
    const save = { ...get().save, marshmallow: !get().save.marshmallow };
    writeSave(save);
    set({
      save,
      toast: save.marshmallow
        ? { title: "The Cocoa Code", text: "Marshmallow mode is on. Better wear a scarf.", icon: "mug" }
        : { title: "The Cocoa Code", text: "Marshmallow mode is off. Back to ordinary snow.", icon: "snowflake" },
    });
  },

  toggleDevUnlock: () => {
    const save = { ...get().save, devUnlock: !get().save.devUnlock };
    writeSave(save);
    set({
      save,
      toast: { title: `Dev unlock ${save.devUnlock ? "on" : "off"}`, text: save.devUnlock ? "Every level is open." : "Levels follow your best scores again.", icon: "lock" },
    });
  },

  finishLaps: () => {
    const { run, save, screen, panel } = get();
    if (!run || run.christmas || run.skating || screen !== "village" || panel) return;
    const level = getLevel(run.levelId);
    const joins = targetPlace(level, run.day, run.slot) === "pond" && !run.cold;
    const skating = { ...run, skating: true };
    set({
      toast: { title: "Three laps!", text: joins ? `${level.name} skates over to join you.` : "Better with company, though.", icon: "snowflake" },
      ...withEgg(skating, save, "skate"),
      ...(joins ? { panel: "chat", message: null, chat: newChat(skating, "pond") } : {}),
    });
  },

  jumpOnIce: (at) => {
    const { run } = get();
    if (!run) return 0;
    const next = landOnIce(run, at);
    const stage = cracksToday(next).length;
    playSound((["iceCreak", "iceCrack", "splash"] as const)[stage - 1]);
    set({ run: next });
    return stage;
  },

  climbOut: () =>
    set({ toast: { title: "Brrr!", text: "Out you come, blue all over. Only cocoa will fix this. The café, quickly!", icon: "snowflake" } }),

  dressSnowman: (outfit) => set(({ run }) => ({ run: run && { ...run, snowman: { day: run.day, outfit } } })),

  saveOutfit: () => {
    const { run, save } = get();
    const outfit = snowmanNow(run, useSettings.getState().keepSnowman);
    if (save.catalog.length >= CATALOG_MAX || isInCatalog(save.catalog, outfit)) return;
    const next = { ...save, catalog: [...save.catalog, outfit] };
    writeSave(next);
    playSound("chime");
    set({ save: next });
  },

  removeOutfit: (outfit) => {
    const { save } = get();
    const next = { ...save, catalog: save.catalog.filter((saved) => outfitKey(saved) !== outfitKey(outfit)) };
    writeSave(next);
    set({ save: next });
  },

  clearToast: () => set({ toast: null }),
}));

/** The run as it was last saved, or last seen when there was nothing to save. */
let savedRun: Run | null = null;

/**
 * Saves the game by itself: after every time slot, and whenever something is found
 * or written down. Never in the middle of a conversation, so a game always
 * carries on from a settled moment.
 */
useGameStore.subscribe(({ run, screen, chat, villager, saveSlot, outcome }) => {
  if (saveSlot === null || !run) return;
  if (screen === "spilled" || outcome) {
    // This story is over, as soon as the gift has been judged.
    if (savedRun === null) return;
    savedRun = null;
    useGameStore.setState({ games: writeGame(saveSlot, null) });
  } else if (screen === "village" && !chat && !villager && run !== savedRun) {
    savedRun = run;
    useGameStore.setState({ games: writeGame(saveSlot, { run, savedAt: Date.now() }) });
  }
});

/** The kettle whistles whenever the Spill mug rises, and the marshmallow plops when it catches something. */
useGameStore.subscribe(({ run }, { run: before }) => {
  if (!run || !before || run === before || run.seed !== before.seed) return;
  if (run.spill > before.spill) playSound("kettle");
  if (run.lidSpent && !before.lidSpent) playSound("plop");
});

/** The record in the bookshop plays while the needle is down and the player is there to hear it. */
let liftNeedle: (() => void) | null = null;
function tendRecord(): void {
  const { room, screen, run } = useGameStore.getState();
  const { muted, music } = useSettings.getState();
  const wanted = screen === "village" && room === "bookshop" && !muted && music > 0 && (run?.switched.includes("records") ?? false);
  if (wanted === (liftNeedle !== null)) return;
  liftNeedle?.();
  liftNeedle = wanted ? playRecord(music) : null;
}
useGameStore.subscribe(tendRecord);
useSettings.subscribe(tendRecord);
