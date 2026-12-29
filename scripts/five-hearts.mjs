/**
 * Checks that every run can reach 5 hearts, using the game's own profile and
 * scoring code, and that a player can learn enough in the time there is: it plays
 * every run through, one moment at a time, using only the written conversations.
 * Also checks that no room ever shows two real clues on one visit. No AI is called.
 *
 *   npm run check:hearts            20,000 seeds per level
 *   npm run check:hearts -- 5000    any other number
 *   npm run check:hearts -- 5000 mistelle    one level only
 */
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, { alias: { "@": fileURLToPath(new URL("..", import.meta.url)) } });
const { LEVELS } = await jiti.import("../lib/levels.ts");
const { NOTE_MAX } = await jiti.import("../lib/aiContract.ts");
const { judge, noteShowsListening, settleHearts } = await jiti.import("../lib/offline.ts");
const { giftFit, makeProfile } = await jiti.import("../lib/profile.ts");
const { seededRandom } = await jiti.import("../lib/random.ts");

const { answerChoice, makeChoices } = await jiti.import("../lib/guide.ts");
const { isChristmasEve, targetPlace } = await jiti.import("../lib/levels.ts");
const { TIME_SLOTS } = await jiti.import("../lib/content/types.ts");
const { MESSAGES_PER_CHAT } = await jiti.import("../lib/config.ts");
const { thingAt } = await jiti.import("../lib/things.ts");
const { LOOKS_PER_VISIT } = await jiti.import("../lib/visits.ts");
const { staffPicks } = await jiti.import("../lib/staffPicks.ts");
const { ROOMS } = await jiti.import("../game/rooms.ts");

/**
 * Plays from the first morning, chatting whenever they are about and always picking
 * the natural reply. Returns how many moments it took to know enough for 5 hearts:
 * a gift that fits two things they were told, and a line worth quoting on the tag.
 */
function momentsNeeded(level, profile, seed) {
  const random = seededRandom(seed ^ 0xc4a7);
  let known = [];
  let heard = [];
  let thread = null;
  let quote = null;
  let moments = 0;
  for (let day = 1; day <= level.days; day++) {
    for (const slot of TIME_SLOTS) {
      if (isChristmasEve(level, day, slot)) return null;
      moments += 1;
      const place = targetPlace(level, day, slot);
      if (!place) continue;
      let revealed = null;
      for (let turn = 0; turn < MESSAGES_PER_CHAT; turn++) {
        const context = { level, profile, place, known, heard, thread, revealed, isFirst: turn === 0, readMenu: false, warmedUp: false, random };
        const choice = makeChoices(context).find(({ move }) => !["direct", "herring", "notTheirs"].includes(move.type));
        const answer = answerChoice(choice, context);
        ({ thread, revealed } = answer);
        heard = [...heard, choice.text, answer.reply];
        if (!answer.clue) continue;
        if (!known.includes(answer.clue.interestId)) known = [...known, answer.clue.interestId];
        if (answer.reply.length <= NOTE_MAX && noteShowsListening(profile, answer.reply)) quote ??= answer.reply;
      }
      const isReady = quote !== null && level.gifts.some((gift) =>
        gift.price <= level.budget &&
        gift.interests.filter((id) => known.includes(id)).length >= 2 &&
        judge(level, profile, gift, quote).hearts === 5);
      if (isReady) return moments;
    }
  }
  return null;
}

/** Rooms where one visit could turn up two real clues. There should be none. */
function crowdedRooms(level, seed) {
  let crowded = 0;
  for (let day = 1; day <= level.days; day++) {
    for (const room of Object.values(ROOMS)) {
      const run = { seed, levelId: level.id, day };
      const things = [
        ...(room.perches ?? []).map(({ id }) => thingAt(run, id)).filter(Boolean),
        ...(room.id === "bookshop" ? staffPicks(run) : []),
      ];
      if (things.filter(({ topicId, isHerring }) => topicId && !isHerring).length > 1) crowded += 1;
    }
  }
  return crowded;
}

const count = Number(process.argv[2] ?? 20_000);
if (!Number.isInteger(count) || count < 1) throw new Error("Give a whole number of seeds, 1 or more");

const only = process.argv[3];
if (only && !LEVELS[only]) throw new Error(`Unknown level "${only}"`);

let failed = false;
for (const level of only ? [LEVELS[only]] : Object.values(LEVELS)) {
  const random = seededRandom(2512);
  const seeds = new Set();
  while (seeds.size < count) seeds.add(Math.floor(random() * 2 ** 32));

  const people = new Set();
  const stuck = [];
  let withoutNote = 0;
  let unsafeWithAi = 0;
  let fewestGifts = Infinity;
  let outOfTime = 0;
  let slowest = 0;
  let total = 0;
  let crowded = 0;
  for (const seed of seeds) {
    const profile = makeProfile(seed, level);
    people.add([...profile.interests, ...profile.herrings].map((topic) => topic.id).sort().join());
    // A note a player could really write: a hint copied word for word from the journal.
    // Any note that shows listening is worth the same, so the first one will do.
    const note = profile.interests
      .flatMap((interest) => [...interest.lines, interest.gossip, interest.clue])
      .find((line) => line.length <= NOTE_MAX && noteShowsListening(profile, line)) ?? "";
    const affordable = level.gifts.filter((gift) => gift.price <= level.budget);
    const winners = affordable.filter((gift) => judge(level, profile, gift, note).hearts === 5);

    if (!winners.length) stuck.push(seed);
    if (affordable.some((gift) => judge(level, profile, gift, "").hearts === 5)) withoutNote += 1;
    // The AI suggests hearts, then settleHearts applies the rules. Even its lowest
    // suggestion must still settle at 5 for some gift.
    if (!affordable.some((gift) => settleHearts(1, giftFit(profile, gift), gift, note !== "") === 5)) unsafeWithAi += 1;
    const needed = momentsNeeded(level, profile, seed);
    if (needed === null) outOfTime += 1;
    else {
      slowest = Math.max(slowest, needed);
      total += needed;
    }
    crowded += crowdedRooms(level, seed);
    fewestGifts = Math.min(fewestGifts, winners.length);
  }

  const reach = count - stuck.length;
  console.log(`${level.name}: ${reach} of ${count} seeds can reach 5 hearts (${((100 * reach) / count).toFixed(2)}%)`);
  console.log(`  different people seen: ${people.size}`);
  console.log(`  fewest 5-heart gifts in any run: ${fewestGifts}`);
  console.log(`  5 hearts possible with no note: ${withoutNote}`);
  console.log(`  not guaranteed when the AI judges: ${unsafeWithAi}`);
  const moments = level.days * TIME_SLOTS.length - 1;
  console.log(`  can be learned in time by chatting alone: ${count - outOfTime} of ${count} (${moments} moments a run, ${(total / (count - outOfTime)).toFixed(1)} needed on average, ${slowest} at most)`);
  console.log(`  visits where ${LOOKS_PER_VISIT} looks could find 2 real clues: ${crowded}`);
  if (stuck.length) console.log(`  stuck seeds: ${stuck.slice(0, 10).join(", ")}`);
  if (stuck.length || unsafeWithAi || outOfTime || crowded) failed = true;
}
process.exitCode = failed ? 1 : 0;
