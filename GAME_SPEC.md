# Hot Chocolae: Hold the T(ea)

A cozy, top-down pixel-art Christmas village game. You have a few days before Christmas to find someone the perfect gift without asking them and spilling the surprise.

This file is the source of truth for the build. Read it fully before writing code, and follow it phase by phase.

**The real problem it shows:** finding a thoughtful gift for someone without asking outright and ruining the surprise, especially when you don't know them well.

**Devpost text (two sentences):** Every Christmas I struggle to find a thoughtful gift without asking outright and ruining the surprise, especially for people I barely talk to. Hot Chocolae turns that into a cozy village game: explore, chat with AI villagers, pick up hints without spilling the tea, and choose the gift that proves you were listening.

---

## Non-negotiables

1. **It must be playable end to end at all times**, from the title screen to Christmas morning to Play again, even if every AI call fails. Build the offline engine (see AI section) before the AI routes.
2. **It must not feel like a chatbot.** Walking, places, the clock, the Spill meter, the journal, the market and the score are visible and central. Chat happens inside a cozy dialogue box, not a full-screen chat app.
3. **API keys stay on the server.** They are read from environment variables inside API routes only. Never send them to the browser or commit them.
4. **Original art only.** All sprites and tiles are drawn in code (see Art). Don't use assets from Stardew Valley, Minecraft or any other game. The inspiration is the mood, not the pixels.

---

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS. Deployed on Vercel.
- Phaser 3 for the walkable village. Load it in a client component with `dynamic(..., { ssr: false })`.
- React overlay on top of the Phaser canvas for all text UI: HUD, dialogue box, journal, market, menus.
- A small shared store (Zustand) between Phaser and React.
- Zod to validate every AI response.
- Groq first, through its OpenAI-compatible endpoint (model name from env var `GROQ_MODEL`). Gemini as backup through `@google/genai` (`GEMINI_MODEL`).
- `localStorage` for saved games, best scores, unlocked levels, easter eggs found and settings. No database.

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`.

---

## Look and feel

Cozy winter night village with warm lights. Think "Stardew Valley meets a snowy Christmas fair", in an original style.

**Palette** (use these as CSS variables and in sprite arrays):

| Name | Hex | Use |
|---|---|---|
| night | `#1B2340` | sky, deep shadows |
| dusk | `#2E3A66` | UI panels |
| snow | `#EEF3FB` | ground snow |
| snow-shadow | `#B9C6E3` | snow shading, footprints |
| cocoa | `#6B3F2A` | wood, dialogue box border |
| cocoa-light | `#A86B47` | wood highlights |
| cream | `#FFF4E0` | dialogue box fill, text on dark |
| lantern | `#FFC56B` | windows, lights, highlights |
| cranberry | `#C2414B` | ribbons, Spill meter, warnings |
| pine | `#2F6B4F` | trees |
| aurora | `#7FE3C3` | sky accent, secret level |

**Fonts:** "Pixelify Sans" for titles and labels, "Nunito" for dialogue and body text. Both via `next/font/google`.

**Logo:** "Hot Chocola**t**e" where the **t** is faded and struck through, and "Hold the T(ea)" underneath in smaller text.

**Feel:**
- Gentle falling snow particles everywhere, more at night.
- Warm window glow that brightens in the evening. Morning, midday, afternoon and evening tint the whole scene.
- Footprints that fade behind the player.
- String lights on the big tree that twinkle.
- Soft sound effects made with the Web Audio API (no audio files): a step crunch, a dialogue blip per character, a chime for a new hint, a kettle whistle when the Spill meter rises. Muted by default, and controlled from the settings.
- Rounded, chunky UI panels in `dusk` and `cream` with `cocoa` borders. Small bounce animations on buttons.

**Settings:** a small knitted mitten peeks in from the edge of the title screen and the village, and opens one panel with tabs. Nothing else on those screens is a toggle.

- **Sound:** mute all (on by default), music volume and sound effects volume. Doors creak, and shop doors ring a little bell.
- **Play:** play offline, the AI's status (online, offline or resting), and text speed (slow, normal, instant). Speech is written out letter by letter, and Continue finishes a line before moving on.
- **Controls:** the keys, or what to tap on a touch screen.
- **Saves:** the three save slots, copy a save code, bring one in, a way back to the title screen, and start fresh, which clears all progress after a confirmation and keeps the settings.
- **Comfort:** reduce motion (follows the device at first), larger text and high-contrast text.
- **About:** credits, version and How to play.

Settings live in `lib/settings.ts` and their own localStorage key, `hot-chocolae-settings`. An option appears only once its feature exists.

**Saved games:** the game saves itself to localStorage after every moment, and whenever something is found or written down. It never saves in the middle of a conversation. There are three slots, each showing the level, day, time and date.

- The title screen offers Continue (the latest save) above New game. A new game takes a free slot, or asks which save to replace. A slot empties when its story ends.
- A run is described and checked by `lib/run.ts`. Give every new field a default there, so older saves and codes still load.
- A save code (`COCOA1-…`) carries one run plus best hearts, eggs, memories and secrets. It is compressed and has a checksum. Lines already heard are stored as short fingerprints, and nothing the player typed is included. Bringing one in never lowers a best score.

**Installable:** "Add to Home Screen" gives the game a pixel-art icon (a steaming mug with a tiny marshmallow) and opens it full screen. The app info file (web app manifest) is `public/app-info.json`. Every icon size is drawn by `npm run make:icons`. There is no service worker, so opening it still needs a connection.

---

## Art (all drawn in code)

16×16 pixel sprites defined as palette-indexed arrays and turned into Phaser textures at startup, scaled 3× with pixel-perfect rendering.

Sprites needed: player (4 directions, 2-frame walk), Mistelle, Sécrétte, 6 villagers, snow tile, path tile, pine tree, cottage (3 tiles wide), café, bookshop and record store, post office, market stall, Christmas tree (big, center of town), frozen pond tiles, lamp post, snowman, teapot, mailbox.

---

## The village map

One screen-sized town, about 30×20 tiles, with the camera following the player. Arrow keys or WASD to move; E or Space to interact. On touch screens, show an on-screen D-pad, an action button and a small jump button. The Controls tab, on touch screens only, can swap the D-pad for a joystick (any angle, and the further it is pushed the quicker the walk) and put it under either thumb.

Places (each has an "interact" spot shown with a small bouncing arrow when the player is near):

1. **Town square** with the big Christmas tree (center).
2. **Hot Chocolae Café**: the cozy heart of town.
3. **Mistelle's cottage** with a balcony garden. On Sécrétte's level it is **Sécrétte's flat** instead: slate roof, an "S" on the sign, and three identical, thriving pots. The back window is visible only by walking behind the cottage.
4. **Bookshop & records**.
5. **Frozen pond**, where you can skate (easter egg). A snowman stands beside it (easter egg).
6. **Post office**, with a mailbox outside and a mail mix-up inside (easter egg).
7. **Christmas market**: the stalls where you buy the gift. Browsable any day; buying happens only on Christmas morning.
8. **Library and co-working space**: where Sécrétte works (secret level only).

9. **Your cottage**, just below the square. Home, with a bed.
10. **Bram's Bakery**, between Balcony Row and the café. The person the player is shopping for is never waiting there.

### Rooms

Every building has a door. E at a door fades into its room; walking out through the doorway fades back to the same spot outside. Rooms are plain data in `game/rooms.ts`, their furniture is drawn in `game/art/furniture.ts`, and what things do is in `lib/roomActions.ts`. Things in a room show the E prompt and do one of these:

- **Look:** a cozy line. Windows change with the time of day.
- **Use:** switches something on or off, such as a fire or a lamp, and lights the room.
- **Take:** puts something in the player's pocket, shown at the top of the journal.

**Every room is its own place.** No two share a shape, a wall, a floor or a light, and each has one signature object that is noticed first. A new room must keep to this. Shapes come from corners cut out of the room (`cuts`), and walls and floors from the styles in `game/art/shell.ts`.

| Room | Shape | Walls | Floor | Light | Signature |
|---|---|---|---|---|---|
| Your cottage | plain rectangle | green stripes | boards | warm gold | stone fireplace |
| Mistelle's cottage | L | cream with red spots | orange herringbone | rosy, warm | window garden |
| Sécrétte's flat | tall and narrow, one corner in | plain white | pale planks | cool blue-white | record shelf in colour order |
| Hot Chocolae Café | wide, with a small lobby | red brick | cream and brown checks | amber | big copper urn |
| Bookshop & Records | S | mustard lattice | wide dark boards | dim, golden | shelves with a rolling ladder |
| Post Office | long and shallow | pale blue tiles | grey flagstones | bright, cool | brass mail tubes |
| Library & Co-working | cross | navy panels | green carpet | quiet, blue-green | great globe |
| Bram's Bakery | tall middle, low sides | cream and orange gingham | dark red quarry tiles | hot orange | great brick oven |

**Place names:** walking into a building shows its name in a small banner at the top for just under 3 seconds, and stepping out shows "Marshmallow Hollow · " and the part of the village. The name stays in small text in the top bar, and follows the player around outside. Every name comes from `lib/content/places.ts`.

**Your cottage:** the bed naps to the next part of the day or sleeps until morning, after asking. Nobody can sleep through Christmas Eve. The desk opens the journal. There is a fireplace, a small tree, a lamp, an armchair and a wrapping table.

**The café:** the counter, Bram's stove, the menu board, the hidden teapot (easter egg) and three tables. Sitting at a table overhears the next one, which gives one free hint a day about the target, dealt from the run's seed. It may be a herring. It adds no Spill, and costs nothing beyond the visit.

**Mistelle's cottage:** a window garden, shelves, photos, a desk and a kitchen doorway. On the evenings she is home in the schedule, the door is on the latch and she can be found inside; at any other time it is locked. She moves between the room and the kitchen, about nine seconds in each. Six of her belongings sit around the room: one hints at a real interest, one at a herring and four at nothing. A different real interest is out on her next evening in. Which ones, and where, is dealt from the seed in `lib/things.ts`. Looking while she is in the room shows nothing and fills the Spill mug by 12 (the prompt warns "She's watching"). While she is in the kitchen, looking is safe. When the evening ends, the player leaves.

**Sécrétte's flat** (her level only): minimal, tidy and reserved, with a record shelf, a fountain pen on the desk and a fern she actually keeps alive. These furnishings never say what she loves, since that changes with every run; only her four belongings do (one real, one herring, two details). The same rules apply: she is in on the evenings of days 1 and 2, in and out of the kitchen, and being seen adds 18 (12 × her 1.5). Her blind is down, so the back-window egg stays with Mistelle.

**Bram's Bakery:** the great oven bakes one batch of three cookies a day, with a ding. Cookies wait in the player's pocket. Giving one to a villager makes them a friend.

**Bookshop & Records:** the story shelves and record crates to browse, and a **staff picks board** with three cards a day: two from villagers, and one from the person the player is shopping for, which hints at a real interest or a herring. Reading it counts as one of the visit's two close looks. If a real interest is already lying on a shelf there, the card is a herring. The cards are written in `lib/content/staffPicks.ts` and dealt in `lib/staffPicks.ts`. The record player plays a short waltz written for the game (`lib/record.ts`) until the needle is lifted or the player leaves.

**Post Office:** one postcard a day from Wren's counter, to any villager. It arrives the next morning, they say thank you, and they are a friend from then on. None can be sent on the last day. The mail mix-up egg is in the mix-up sack, and on day 2 the mailbox outside points the way in.

**Library on Sécrétte's level:** her desk, her coat and one answer in the shared crossword. One hints at a real interest, one is a herring and one says nothing, in an order dealt from the seed. Each is a close look.

**Shop sounds:** an oven ding, a page rustle and a stamp thump, in `lib/sounds.ts`.

### Noticing

Small belongings also turn up on three benches, in the café, the bookshop and the post office, and in the library. Pressing E looks at one, and offers **Notice** (P, or E again), which pins a sketch in the scrapbook with the exact line that was shown. Nothing is taken. Stickers are sorted into "She'd love", "She already has" or "Not sure", and the results compare them with the truth, like notes.

**Two looks per visit.** Indoors, the player can look closely at up to two belongings on each visit, and at most one of those can be a real clue. No room ever holds more than one real interest at a time, so nothing has to be refused in a way that gives it away. Looking again at the same thing is free, and so is anything on a bench. Furniture, windows and lamps don't count.

What lies where is dealt from the seed: one real interest at a time in the target's home, one in a public room (the library on Sécrétte's level), and a herring in another. Everything else, benches included, is a harmless detail. One real interest is never left lying about, so it has to come from people. Things around the village carry the owner's name tag.

### Memories

Four things are hidden on Mistelle's level: under the armchair cushion at home, inside a book at the bookshop, at the back of a pigeonhole in the post office, and in the snow behind the café. Finding one plays a short scene of the player and Mistelle years ago, which ends with one real interest from this run, preferring one not heard yet. Each is found once ever, counted on the title screen ("Memories: x/4") and can be watched again there without the hint. They are written in `lib/content/memories.ts` and drawn in `game/art/memories.ts`.

The bookshop, post office and library are there to look around, until Stage 7 fills them in.

Six scripted villagers (no AI) live here: **Old Bram** the baker, **Pip** with a sled made out of a door, **Wren** who is the post, **Granny Nutmeg** who names her candles, **Tobias Wick** the lamplighter who is afraid of the dark, and **Odette** who owns the bookshop and cries at everything. Their words are in `lib/content/villagers.ts`.

- **Meeting them:** the first time, each says who they are, something from before, and a quirk, one line at a time. After that they open each day with a line about that day's event (`lib/events.ts`), and have more about their own life for anyone who comes back. They never run out, and always say where the target is.
- **Where they are:** each has a round of haunts that changes through the day and from day to day (`HAUNTS` and `ROUNDS` in `game/map.ts`). No two share one, and none is in the way of a door or the target. On Christmas Eve they all stand by the big tree.
- **Layered hints** (`lib/gossip.ts`): the run's four real interests and two herrings are dealt out from the seed, one to each villager, and never to someone the gossip mentions. Each has three hints about theirs, and each hint uses one moment: something vague (straight away), the gossip itself (after talking on two days, or as a friend), and the plain truth (only as a friend). The box says when there is more to come.
- **Spill:** the vague hint adds 5 and the gossip 15, times the level's rate. Friends add nothing.
- **Friends** (`lib/friends.ts`): talking on three different days, a cookie, or a postcard. A small heart shows in their box.

---

## Core loop

1. **Title screen:** logo, level select (locked levels show a padlock), best scores, eggs found (for example "Eggs: 2/7"), a How to play panel. **Prologue:** choosing a level opens a short visual-novel prologue (5 panels for Mistelle, 3 for Sécrétte) with Continue and Skip. It ends with the tip: "Talk about her life, not about gifts."
2. **Each day has four moments:** Morning, Midday, Afternoon and Evening. The top bar shows them as four small bars.
   - Walking about outside, benches, eggs and saying hello are free. So is the player's own cottage: only a nap or a sleep there uses time.
   - **Going into any other building uses one moment**, whatever is done inside. The bar half-empties on the way in, and the moment passes on the way out. A saved visit carries on indoors.
   - **A chat with the target** uses one moment and gives **3 messages**. **Gossip with a villager** uses one.
   - A chat during a visit is the moment that visit costs. It is never charged twice.
   - The last moment of the last day is the Christmas Eve gathering, so there are 19 moments on Mistelle's level and 11 on Sécrétte's.
3. **The target appears in different places at different times** (a simple schedule per level). Finding them is part of the game.
4. **Chat:** a dialogue box opens with their portrait. They speak one line at a time, with a Continue button. You pick one of **3 replies** (see Guided conversations), or type your own when the AI is on. Clue lines look exactly like ordinary ones.
5. **Spill meter:** a mug of hot chocolate in the HUD that fills as you ask directly. At 100 it overflows: "You spilled the tea. They know." The run ends with a gentle, funny screen and a Try again button.
6. **Journal (J key or button):** nothing is added automatically. Every line from anyone has a small pencil button, "Jot it down" (P key). Its **Scrapbook** page holds what has been noticed. The journal keeps each note word for word as it was said or shown, the day it was found, and a toggle to mark it "real" or "herring".
7. **After the last day, Christmas morning:** walk to the market, choose one gift within the budget, and optionally write a short note on the tag. Then give it just as it is, or take it home to wrap. Until it is given, the stalls will swap it.
8. **Unwrapping:** a cozy cutscene with their reaction, 1–5 hearts, the reason, then a reveal of what they were really hinting at and which hints were herrings.
9. **Results:** hearts, best score, eggs found this run, and "One more try". Each run hides a different answer.

### Guided conversations

Every turn offers three written replies, in a random order. This is the main way to play, and the only one offline. Tapping one never calls the AI.

- **Natural:** opens one of their real interests, preferring one that suits the place. They answer with a teaser. The right follow-up next turn reveals the real hint. An opened topic carries over to the next chat. Sécrétte holds back once before telling, unless she has warmed up. After her menu board has been read, her usual order is offered here.
- **Misleading:** sounds just as friendly, but leads to a red herring.
- **Too direct:** asks about gifts or wishes. She deflects, and the Spill mug fills (directness 3).

At most one real hint per chat comes from the natural replies.

### The Christmas Eve story

Told on the last evening, and from the title screen ("The Reason for Christmas: He really loves me..."). Luke 2 panels, then "Why did Jesus come?", then a card asking "Do you know God loves you?" with "Read it as Written: Luke 2" (an in-game open book, no external links) and "Continue". Everything can be skipped and nothing is scored. Once the story has been read to the end, the book also appears on the title screen. Scripture is KJV and is never reworded.

---

## Setting

The village is **Marshmallow Hollow**, a made-up place. No real-world places, brands, artists or currencies. Money is gold coins. The one exception is the Christmas Eve story, which quotes Luke 2.

---

## Levels

| Level | Target | Days | Budget | Difficulty |
|---|---|---|---|---|
| 1 | **Mistelle**, your best friend | 4 | 30 gold | Chatty and warm, but now and then she’d rather tell you another day. Spill rises slowly. |
| 2 (optional, only if time allows) | **Noëlle**, your cousin | 4 | 25 gold | Polite but busy. Fewer hints, more herrings. |
| Secret | **Sécrétte**, the new coworker you barely know | 3 | 20 gold | Formal, short replies, at the café in the mornings, out on an errand at midday, at the library in the afternoons, and at home in the evenings. Spill rises 1.5× faster. Gossip is her main source of hints. |

The number of days is set in one place, `DAYS_PER_LEVEL` in `lib/config.ts`. Schedules repeat if there are more days than rows, and the prologue, Christmas Eve and saves all follow it. A game saved when a level was longer carries on from the new last day.

**Holding back:** once Mistelle has shared something, 6 times in 10 she stops short when asked about the next thing ("Ask me next time!") and talks of something else instead. Picking it up in the next conversation always gets the rest, and the journal's tip says so. Her very first subject never works this way.

**How a run plays out**, from `npm run balance`, which plays 2,000 runs of each kind with the game's own code (minutes are an estimate, "loves" are the 4 real interests):

| Player | Mistelle, 4 days | Sécrétte, 3 days |
|---|---|---|
| Hurried: skips half the moments, often picks the wrong reply | 15 min, 9 hints, 3.3 loves, could win 75% of runs | 12 min, 6 hints, 2.3 loves, 35% |
| Typical | 19 min, 23 hints, all 4 loves by the afternoon of day 3 | 16 min, 15 hints, all 4 by the evening of day 2 |
| Careful | 19 min, 22 hints, all 4 by the morning of day 3 | 16 min, 19 hints, all 4 by the morning of day 2 |
| Expert: also knows the free hints | 19 min, 24 hints, all 4 on day 1 | 16 min, 20 hints, all 4 on day 1 |

**Unlocking:** the secret level unlocks after a 4-heart or better result on the level before it. The title screen shows a frosted door with a keyhole until then, labelled "???".

**Personalities**

- **Mistelle:** 24, warm, chatty, a bit dramatic. Kills every plant she owns but keeps trying. Talks with lots of exclamation marks.
- **Sécrétte:** reserved, dry humour, precise. Warms up only when you show you've noticed something specific about her (see easter eggs). Short sentences.

**Interest pools.** Each run picks **4 real interests** and **2 red herrings** using a seed.

Mistelle's pool (12): balcony gardening, lantern photography, a trip to see the Northern Lights she's saving for, spiced cocoa, the Hollow's folk fiddle songs, baking, journaling, ice skating, cozy reading nights, paper-star folding, stargazing, secondhand treasures.
Mistelle's herrings (pick 2 from 6): already owns a fancy camera strap, hates scented candles, got a mug collection last year, finds gift tokens impersonal, already has too many plushies, is allergic to lilies.

Sécrétte's pool (10): fountain pens, old clarinet records, crosswords, whisked evergreen tea, rock climbing, plain simple design, Foxes & Lanterns (an old board game), sourdough, birdwatching, old shadow plays.
Sécrétte's herrings (pick 2 from 5): already owns a nice planner, dislikes clutter on her desk, doesn't drink alcohol, already has very good earmuffs, is not a "cute stuff" person.

**Market:** 16 gifts per level, each with a name, a price in gold (4 to 28), a small pixel icon and the interests it matches. Include 4 generic gifts per level (scented candle, mug, gift token, plush toy). Generic gifts cap the score at 2 hearts.

**Wrapping** (`lib/wrapping.ts`, words in `lib/content/wrapping.ts`, pictures in `game/art/wrapping.ts`): the wrapping table in the player's cottage has six papers and six ribbons per level, each with a small description, and a seventh ribbon for a player with the red spool in their pocket. Every interest on the level has exactly one paper or ribbon that suits it, hinted at and never named. If either choice suits one of the recipient's real interests, the gift earns one more heart, up to 5. This is added after the judge's verdict, so it is the same online and offline. The parcel appears in the unwrapping scene as it was wrapped. A save code carries the gift, but never the words on its tag.

---

## Easter eggs and loopholes

Hard to find, genuinely useful, and tracked on the title screen ("Eggs: x/7").

1. **Hold the tea:** interact with the hidden teapot behind the café counter 3 times in a row. "You held the tea." The Spill meter drops by 30, once per run.
2. **The snowman heard everything:** talk to the snowman by the pond in the evening. It "overheard" the target and gives one free real hint.
3. **Peek through the window:** walk behind Mistelle's cottage in the evening to see her back window. Reveals one real interest without talking.
4. **Mail mix-up:** look in the post office's mix-up sack on day 2 (the mailbox outside points the way). A misdelivered catalogue shows something the target already ordered, which marks notes and stickers about one herring automatically in the journal.
5. **Skate and chat:** skate 3 laps around the pond (sliding onto the bank for a moment is forgiven), and the target joins you if they're nearby. While skating, the Spill penalty for that conversation is halved.
6. **Hypothetical loophole:** asking in hypotheticals ("If you were stranded on an island, what three things would you bring?") counts as indirect. Mention it nowhere in the UI; players discover it.
7. **Sécrétte's order:** read the café menu board, then mention her exact usual order to her. She warms up and gives longer, more open replies for the rest of the run.

### Days and guidance

Every morning a small banner says what the day is about (`lib/events.ts`, words in `lib/content/events.ts`). The last day is always the gathering, and the others are used in order, so a 3-day level has the first snowfall, the mail mix-up and Christmas Eve. Days beyond the list are quiet ones.

| Day | Event | What it changes |
|---|---|---|
| 1 | First snowfall | The snow comes down twice as thick |
| 2 | Mail mix-up | The mix-up sack egg in the post office |
| 3 | Carols in the square | Three singers by the big tree until dusk. Listening is free, and once per run one of them hums a real hint, with no Spill |
| 4 | Everybody's in a hurry | Only on a level of five days or more |
| Last | Christmas Eve | The gathering at the big tree |

One day is always a hurried one, when the guiding arrow waits until the player has asked somebody: day 4 on a long level, and otherwise the last day.

- Villagers open each day with a line about its event.
- **Today's tip** (`lib/guidance.ts`) is at the top of the journal, and is whatever would help most right now: a full Spill mug, somebody not found yet, the day's event, or the market and the wrapping table on Christmas morning.
- **The guiding arrow** floats beside the player from the afternoon on, pointing at the target, if the player has not come near them that day. It goes once they are found.

### The frozen pond

Walking on the ice is a slide: slow to start, slow to turn, and it carries on for a moment after letting go (`game/WalkScene.ts`). Shift or C jumps anywhere, and touch screens have a small arrow button beside E. Jumping on the ice breaks it a little at a time (`lib/ice.ts`, pictures in `game/art/ice.ts`):

1. A creak and a hairline crack.
2. A crack that runs right across, and a wobble.
3. A splash. The player climbs out on the bank, blue and shivering.

Until they have had a cocoa, nobody will chat or gossip. Walking into the café is enough, and costs the moment any visit there costs. The hole stays for the rest of the day and can be skated around; by morning the ice has mended. Nobody shivers on Christmas Day. The cracks and the cold are part of the saved game.

### The snowman

Talking to the snowman by the pond opens his own screen (`components/SnowmanBuilder.tsx`, wardrobe in `lib/snowman.ts`, drawn in `game/art/snowman.ts`). He can have a new body, hat, scarf, nose, eyes, arms and something to hold, and whatever he has on is what stands by the pond. It is always free. In the evening he still says what he overheard, at the top of the same screen.

- **Snowman Catalog:** "Save outfit" keeps him on a shelf of twelve, in every future game. It is part of the save, and travels in save codes.
- **Keep the snowman** (Village tab, on by default): turned off, he is back in his old hat and scarf every morning. Each new game starts with the plain one.
- **Rarer things** only appear once earned, and are never listed as missing: a marshmallow hat (Cocoa mode or the recipe), a paper crown (five hearts on any level), mittens on a string (all four memories), the teapot (its egg), skates (the skating egg) and a bit of the moon (Midnight Cocoa).

### Prologue, top bar and sounds

- **Prologue** (`components/Prologue.tsx`): a storybook told in words only, centred on a night sky with stars, slow snow and a faint warm glow from below. Lines fade in one at a time at the chosen text speed. The first press of Continue brings in the rest of the page, the next turns it, and Skip leaves. With reduced motion or instant text, every line is there at once.
- **Top bar** (`components/Hud.tsx`): the same stitched paper as the menus, with the time of day and the Spill mug each in a dark little window.
- **Sounds** (`lib/sounds.ts`), all made in code and all following the Sound settings: footsteps in snow and softer ones indoors, a chime when something is jotted down or noticed, a kettle when the Spill mug rises, a plop when the marshmallow catches it, coins at the market, a fire, lamp switches, doors, bells, the oven, stamps, pages, the pond's ice, and mittens on the snowman.

**Grandma's lost recipe** (`lib/recipe.ts`), never announced as a quest:

- The second time the player talks to Old Bram, he mentions once per run that his grandmother's cocoa was "written in arrows, like a dance".
- Five torn scraps: ↑↑ behind the café's copper urn, ↓↓ in the bakery's butter churn, ←→ under the big tree, ←→ in a book on the library's far shelves, and "B, A" ("Butter, then Almonds") behind the snowman. Indoors, the second look finds them. They are kept for good, across runs, and fill a "?" page in the journal.
- With all five, the café stove opens the recipe: ten steps, by arrow keys with B and A, or by on-screen arrows and two jars. A wrong step starts again. Finishing it turns on Cocoa mode, and asks for a name, which is optional.
- **Cocoa mode:** marshmallow snow and a scarf; a marshmallow on the Spill mug that catches the first mistake of each run (any slip worth 10 or more); villagers use the player's name; gossip spills half as much, the second hint needs no wait, and the plain truth needs only two days or friendship. The stove can turn it off again.
- **The name** is a setting (Play tab, in Cocoa mode). It stays on the device: never in a run, a save code or an AI request.
- **Midnight Cocoa:** five hearts with Mistelle in Cocoa mode shows a last scene, before the results, of the two of them on the doorstep. It can be looked back on.
- Both are listed under "Older secrets" below the easter eggs, and don't count as eggs.

**The Cocoa Code** (↑↑↓↓←→←→BA) on the title screen turns Cocoa mode on or off without the recipe. Typing "fragile" on the title screen opens every level, for testing. On touch screens, tapping the faded "t" in the logo 5 times does the first, and holding the "???" door for 3 seconds opens a text box for the word.

---

## AI design

### Hidden profile

A new run creates a random **seed**. The server turns `(seed, level)` into the hidden profile with a seeded random function. The same seed always gives the same profile. The browser receives the profile only at the final reveal.

### `POST /api/chat`

Input: `seed`, `level`, `place`, `timeOfDay`, `day`, the last 8 messages, the player's message, and modifiers (`skating`, `warmedUp`).

The server builds the character's system prompt from the hidden profile, personality, place and time. Rules for the character:
- Stay fully in character and keep replies to 1–3 sentences.
- Mention real interests naturally when the conversation touches them, never as a list.
- Mention red herrings naturally too, as things already owned or disliked.
- Never say what they want for Christmas or name a gift. If asked directly, deflect playfully and get a little suspicious.
- Sécrétte gives shorter, drier answers unless `warmedUp` is true.

The model returns JSON, validated with Zod:
```
{ "reply": string,
  "directness": 0 | 1 | 2 | 3,
  "clue": { "interestId": string | null, "isHerring": boolean } | null,
  "mood": "happy" | "neutral" | "suspicious" }
```

`directness` scores the **player's** message: 0 for normal chat, 1 for an indirect or hypothetical probe, 2 for a pointed question about wants or likes, 3 for asking outright about gifts or Christmas.

The journal entry for a clue is always the reply itself, never a note written by the model.

Code rules:
- Spill gained per message: directness 0 → 0, 1 → 4, 2 → 14, 3 → 35. Sécrétte multiplies by 1.5; skating halves it.
- If the reply contains the name of any market gift, ask again once; if it still does, remove that sentence.
- Malformed JSON: retry once with Groq, then try Gemini, then use the offline engine.

### `POST /api/judge`

Input: `seed`, `level`, `giftId`, `note`. The server rebuilds the profile and asks the model for:
```
{ "reaction": string, "hearts": 1-5, "reason": string }
```
Code then enforces the rules: generic gifts cap at 2 hearts; a gift that matches 2 or more real interests is at least 4 hearts; a note that refers to a real hint adds 1 heart (maximum 5); a gift that matches a herring caps at 1 heart.

**Every run can reach 5 hearts.** A profile is only used if some affordable gift matches 2 or more of its real interests and none of its herrings; otherwise the seed draws again. That gift earns at least 4 hearts, and a note that refers to a real hint makes it 5. `npm run check:hearts` proves this for both levels by running the real profile and scoring code over thousands of seeds. It also plays every run through, one moment at a time, to prove that enough can be learned in the time there is, and checks that no visit could turn up two real clues. Run it again after changing gifts, prices, budgets, interests, herrings, schedules, days or the scoring rules.

### Offline engine (build this first)

A scripted fallback in `lib/offline.ts` that needs no API:
- Directness by keyword rules: "christmas", "gift", "present", "want", "wishlist" score 3; "favourite", "like", "love" score 2; "if you", "imagine", "would you rather" score 1; otherwise 0.
- Replies are chosen from 4–6 written lines per interest and per herring, picked when the player's message mentions a related topic or the current place matches the interest (balcony → gardening, pond → skating). Otherwise use a cozy small-talk line.
- The judge scores by matching gift tags to the hidden profile.

The game uses the offline engine automatically when the AI fails, and the HUD shows a tiny "offline" snowflake. Players can also choose "Play offline" in the settings.

---

## Build phases (commit and push after each)

1. **Village (walkable):** project structure, palette, fonts, code-drawn sprites, the tile map, movement, camera, collisions, snow, interact prompts and an empty HUD. Deploy to Vercel.
2. **Full loop offline:** store, days and moments, target schedule, dialogue box, the offline engine, Spill meter, journal, the market, Christmas morning, unwrapping, results, Play again, best score. **The whole game must be playable offline by the end of this phase.**
3. **AI:** `/api/chat` and `/api/judge` with Groq, the Gemini fallback, Zod validation, the gift-name guard and the retries.
4. **Secret level and eggs:** Sécrétte, the level lock and unlock, all 7 eggs, The Cocoa Code, and the eggs counter.
5. **Polish:** title screen, transitions, time-of-day tint, sounds, mobile controls, How to play, loading states ("Mistelle is typing…").
6. **Optional:** Noëlle as level 2.

## Done means

- From the live URL, a new player can go from the title screen to Christmas morning to results to Play again without errors, on desktop and phone.
- Direct questions visibly fill the Spill meter; hypotheticals barely do.
- Two runs in a row have different right answers.
- With the API keys removed, the game still plays fully on the offline engine.
