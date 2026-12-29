/**
 * Checks that every run can reach 5 hearts, using the game's own profile and
 * scoring code. No AI is called.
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
    fewestGifts = Math.min(fewestGifts, winners.length);
  }

  const reach = count - stuck.length;
  console.log(`${level.name}: ${reach} of ${count} seeds can reach 5 hearts (${((100 * reach) / count).toFixed(2)}%)`);
  console.log(`  different people seen: ${people.size}`);
  console.log(`  fewest 5-heart gifts in any run: ${fewestGifts}`);
  console.log(`  5 hearts possible with no note: ${withoutNote}`);
  console.log(`  not guaranteed when the AI judges: ${unsafeWithAi}`);
  if (stuck.length) console.log(`  stuck seeds: ${stuck.slice(0, 10).join(", ")}`);
  if (stuck.length || unsafeWithAi) failed = true;
}
process.exitCode = failed ? 1 : 0;
