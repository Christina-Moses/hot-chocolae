/**
 * Plays many runs with the game's own code, and reports how long a run takes and
 * how much four kinds of player find out. No AI is called.
 *
 *   npm run balance                      as the game is now
 *   npm run balance -- mistelle 4 0      one level, with other days, and another chance of holding back
 *
 * Minutes are an estimate: 200 words a minute, the real walking speed, and a few
 * seconds to think about each choice.
 */
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": fileURLToPath(new URL("..", import.meta.url)) } });
const load = (path) => jiti.import(`../${path}.ts`);
const { LEVELS, isChristmasEve, isIn, targetPlace } = await load("lib/levels");
const { TIME_SLOTS } = await load("lib/content/types");
const { answerChoice, makeChoices } = await load("lib/guide");
const { MESSAGES_PER_CHAT } = await load("lib/config");
const { NOTE_MAX } = await load("lib/aiContract");
const { judge, noteShowsListening } = await load("lib/offline");
const { makeProfile } = await load("lib/profile");
const { seededRandom } = await load("lib/random");
const { newRun } = await load("lib/run");
const { hintFrom, hintsGiven, nextHint } = await load("lib/gossip");
const { withTalk } = await load("lib/friends");
const { thingAt } = await load("lib/things");
const { explore } = await load("lib/eggs");
const { areSinging, hearCarols } = await load("lib/carols");
const { ROOMS } = await load("game/rooms");
const { PLACES, TARGET_STANDS, villagersAt } = await load("game/map");

const RUNS = 2000;
const WORDS_A_SECOND = 200 / 60;
const WALK = 62;
const THINK = 4;
/** Prologue, Christmas Eve, sorting the journal, the market, the wrapping and the ending. */
const BOOKENDS = 7 * 60;

/** What each kind of player does with the four moments of a day. */
const PLAYERS = {
  hurried: { plan: ["pass", "chat", "pass", "chat"], pickNatural: 0.6, usesFreeHints: false },
  typical: { plan: ["chat", "gossip", "chat", "visit"], pickNatural: 0.75, usesFreeHints: false },
  careful: { plan: ["chat", "gossip", "chat", "visit"], pickNatural: 1, usesFreeHints: false },
  // Knows where the free hints are: the snowman, the back window and the carol singers.
  expert: { plan: ["chat", "gossip", "chat", "visit"], pickNatural: 1, usesFreeHints: true },
};

function play(level, seed, { plan, pickNatural, usesFreeHints }) {
  const profile = makeProfile(seed, level);
  const isReal = (id) => profile.interests.some((topic) => topic.id === id);
  const random = seededRandom(seed ^ 0xba1a);
  let run = newRun(level.id, seed);
  let hints = 0;
  let quote = null;
  let readyDay = null;
  let allDay = null;
  let seconds = BOOKENDS;
  let at = { x: 240, y: 214 };
  const read = (text) => { seconds += text.split(/\s+/).length / WORDS_A_SECOND; };
  const walkTo = ({ x, y }) => { seconds += (Math.abs(x - at.x) + Math.abs(y - at.y)) / WALK; at = { x, y }; };
  const learn = (id, text) => {
    hints += 1;
    if (id && !run.told.includes(id)) run = { ...run, told: [...run.told, id] };
    if (id && isReal(id) && text.length <= NOTE_MAX && noteShowsListening(profile, text)) quote ??= text;
  };
  const chat = (place) => {
    walkTo(TARGET_STANDS[place]);
    let revealed = null;
    for (let turn = 0; turn < MESSAGES_PER_CHAT; turn++) {
      const context = { level, profile, place, known: run.told, heard: run.heard, thread: run.thread, revealed, isFirst: turn === 0, readMenu: false, warmedUp: false, random };
      const choices = makeChoices(context);
      const natural = choices.find(({ move }) => !["direct", "herring", "notTheirs"].includes(move.type));
      const wrong = choices.find(({ move }) => ["herring", "notTheirs"].includes(move.type));
      const choice = random() < pickNatural ? natural : wrong;
      choices.forEach(({ text }) => read(text));
      seconds += THINK;
      const answer = answerChoice(choice, context);
      read(answer.reply);
      revealed = answer.revealed;
      run = { ...run, thread: answer.thread, heard: [...run.heard, choice.text, answer.reply] };
      if (answer.clue) learn(answer.clue.interestId, answer.reply);
    }
  };
  const gossip = (day, slot) => {
    const people = villagersAt(day, slot, false).filter(({ id }) => nextHint(run, id) === "ready");
    if (!people.length) return false;
    // Whoever has said least so far, and is closest.
    const [who] = people.sort((a, b) => hintsGiven(run, a.id) - hintsGiven(run, b.id) || Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
    walkTo(who);
    seconds += THINK + 6;
    const { text, topicId } = hintFrom(run, who.id);
    const isVague = hintsGiven(run, who.id) === 0;
    run = { ...withTalk(run, who.id), gossiped: [...run.gossiped, who.id] };
    read(text);
    learn(isVague ? null : topicId, text);
    return true;
  };
  const visit = (day, moment) => {
    const room = ["cafe", "post", "bookshop", "library"][(day + (seed % 4) + moment) % 4];
    walkTo(PLACES.find((place) => place.room === room));
    seconds += 25;
    const perches = [...(ROOMS[room].perches ?? [])].sort(() => random() - 0.5).slice(0, 2);
    for (const { id } of perches) {
      const thing = thingAt({ ...run, day }, id);
      if (!thing) continue;
      read(thing.line);
      learn(thing.topicId, thing.line);
    }
  };

  let moments = 0;
  for (let day = 1; day <= level.days; day++) {
    TIME_SLOTS.forEach((slot, i) => {
      run = { ...run, day, slot };
      if (isChristmasEve(level, day, slot)) return;
      moments += 1;
      seconds += 3; // the day card
      if (usesFreeHints) {
        for (const spot of ["snowman", "window"]) {
          if (slot !== "evening" || run.eggs.includes(spot)) continue;
          const found = explore(spot, run, 1, random);
          if (!found?.egg) continue;
          seconds += 8;
          run = { ...found.run, eggs: [...found.run.eggs, spot] };
          if (found.jotting) learn(found.jotting.topicId, found.jotting.text);
        }
        if (areSinging(run) && !run.heardCarols) {
          const sung = hearCarols(run, 0);
          run = sung.run;
          if (sung.jotting) learn(sung.jotting.topicId, sung.jotting.text);
        }
      }
      const place = targetPlace(level, day, slot);
      const wish = plan[i];
      if (wish === "chat" && place) chat(place);
      else if (wish === "gossip" || wish === "chat") {
        if (!gossip(day, slot) && place) chat(place);
      } else if (wish === "visit") {
        if (place && isIn(level, day, slot)) chat(place);
        else visit(day, i);
      }
      const loves = run.told.filter(isReal).length;
      const isReady = quote && level.gifts.some((gift) =>
        gift.price <= level.budget && gift.interests.filter((id) => run.told.includes(id)).length >= 2 && judge(level, profile, gift, quote).hearts === 5);
      if (isReady) readyDay ??= day + i / 4;
      if (loves === profile.interests.length) allDay ??= day + i / 4;
    });
  }
  return { loves: run.told.filter(isReal).length, herrings: run.told.filter((id) => !isReal(id)).length, hints, moments, minutes: seconds / 60, readyDay, allDay };
}

const [only, days, chance] = process.argv.slice(2);
const average = (runs, of) => runs.reduce((sum, run) => sum + of(run), 0) / runs.length;
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
/** 2.25 is midday on day 2. */
const when = (at) => (at === undefined ? "never" : `day ${Math.floor(at)} ${TIME_SLOTS[Math.round((at % 1) * 4)]}`);
for (const original of only ? [LEVELS[only]] : Object.values(LEVELS)) {
  if (days) original.days = Number(days);
  if (chance !== undefined && original.shy) original.shy.chance = Number(chance);
  const level = original;
  console.log(`${level.name}, ${level.days} days${level.shy ? `, holds back ${Math.round(level.shy.chance * 100)}% of the time` : ""}`);
  for (const [name, player] of Object.entries(PLAYERS)) {
    const runs = Array.from({ length: RUNS }, (_, i) => play(level, (i * 2654435761) >>> 0, player));
    const ready = runs.flatMap(({ readyDay }) => readyDay ?? []);
    const all = runs.flatMap(({ allDay }) => allDay ?? []);
    console.log(
      `  ${name.padEnd(8)} ${average(runs, (r) => r.minutes).toFixed(0)} min · ${average(runs, (r) => r.hints).toFixed(1)} hints · ${average(runs, (r) => r.loves).toFixed(1)} of 4 loves, ${average(runs, (r) => r.herrings).toFixed(1)} of 2 herrings` +
      ` · could win: ${((100 * ready.length) / RUNS).toFixed(0)}%, usually by ${when(middle(ready))} · knows all: ${((100 * all.length) / RUNS).toFixed(0)}%${all.length ? `, by ${when(middle(all))}` : ""}`,
    );
  }
}
