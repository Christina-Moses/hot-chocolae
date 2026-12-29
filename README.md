# Hot Chocolae: Hold the T(ea)

A cozy pixel-art Christmas village game. You have a few days to find someone the perfect gift, without asking them and spilling the surprise.

> **For judges:** type `fragile` on the title screen (or hold the frosted door for 3 seconds on a phone) to unlock the secret level.

## The real problem

Every Christmas it's hard to find a thoughtful gift. Asking outright ruins the surprise, and guessing is harder still when you barely know the person.

Hot Chocolae turns that into a game about paying attention. You walk around Marshmallow Hollow, chat about everyday things, notice what matters to someone, and choose a gift that shows you were listening.

## How to play

1. **Find them.** The person you're shopping for moves around the village through the day. The villagers know where to look.
2. **Chat about small things.** You can say three things per chat, then time moves on. Pick one of three replies, or type your own when the AI is available.
3. **Jot things down.** Nothing goes into your journal by itself. When a line seems worth remembering, tap the pencil beside it or press <kbd>P</kbd>. Clues look just like small talk, so you decide what matters.
4. **Sort your notes.** Some are real passions. Others are red herrings: things they already own or can't stand.
5. **Don't spill the tea.** Direct questions fill the Spill mug, and so does gossiping with villagers. If it overflows, the surprise is ruined.
6. **Choose one gift.** On Christmas morning, go to the market, stay within budget, and write a note for the tag.

Every new run hides a different answer from the one before. There are also seven easter eggs to find. We won't say where.

| Action | Keyboard | Phone or tablet |
|---|---|---|
| Walk | <kbd>WASD</kbd> or arrow keys | On-screen pad |
| Interact | <kbd>E</kbd> or <kbd>Space</kbd> | Round **E** button |
| Pick a reply | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> or click | Tap |
| Jot a line down | <kbd>P</kbd> or click the pencil | Tap the pencil |
| Open the journal | <kbd>J</kbd> | Tap **Journal** |

The game saves itself as you go, in three slots. To carry on another device, open the settings (the gingerbread cookie in the top corner), choose **Saves**, and copy a save code.

## Levels

| Level | Who | Days | Budget | What it's like |
|---|---|---|---|---|
| 1 | **Mistelle**, your best friend | 5 | 30 gold | Warm, chatty and a bit dramatic. She opens up easily. |
| Secret | **Sécrétte**, the coworker you barely know | 3 | 20 gold | Dry, precise and reserved. The Spill mug fills 1.5 times faster. |

The secret level opens after you earn 4 hearts or more with Mistelle.

## The Christmas story

On Christmas Eve, the village gathers at the big tree to hear the story of Jesus' birth from Luke 2 (King James Version), told in pixel-art panels with a music box. It continues with "Why did Jesus come?" and an in-game open book where you can read Luke 2:1–20 as written.

You can also open the story from the title screen. All of it can be skipped, and it never affects your score.

## How the AI works

The AI plays the character and reacts to your gift. The game's own code sets the rules.

```mermaid
flowchart TD
    Seed["Random seed for each run"] --> Profile["Hidden profile<br/>4 real interests, 2 red herrings"]
    Player["Player speaks"] --> How{"How?"}
    How -->|"Taps a written reply"| Script["Scripted answer<br/>no AI call"]
    How -->|"Types their own words"| Limit{"Rate limit<br/>12 a minute, 80 an hour"}
    Gift["Christmas morning:<br/>gift and note"] --> Limit

    Limit -->|"Within limit"| Groq["1. Groq"]
    Limit -->|"Over limit"| Offline["3. Offline engine"]
    Groq -->|"Fails"| Gemini["2. Gemini"]
    Gemini -->|"Fails"| Offline

    Profile -.-> Groq
    Profile -.-> Gemini
    Profile -.-> Offline
    Profile -.-> Script

    Groq --> Check["Validate and apply the game's rules"]
    Gemini --> Check
    Check --> Result{"Chat or gift?"}
    Offline --> Result
    Script --> Direct
    Result -->|"Chat"| Direct["Reply and directness score, 0 to 3"]
    Result -->|"Gift"| Judge["Judge: reaction and 1 to 5 hearts"]
    Direct --> Spill["Spill meter"]
    Direct --> Pencil["Player may jot the line down"]
```

- **Hidden seeded profile.** Each run's seed picks four real interests and two red herrings. The same seed always gives the same person, so chats, gossip and the final judgement agree. The game doesn't show the profile until the results.
- **Groq, then Gemini, then offline.** Groq gets a second try when a retry could help, and Gemini gets one try as backup. If neither gives a valid answer, a scripted engine in the browser takes over. The whole game can be played without any AI, and a small snowflake shows when it's offline.
- **Directness scoring.** Every message gets a score from 0 (everyday chat) to 3 (asking outright about gifts).
- **Spill meter.** The code turns that score into Spill, so the model can't decide how much is added. At 100, the run ends.
- **Guard rails.** Every AI answer is checked with Zod. The code limits how quickly hints appear and stops characters from naming market gifts that would give the answer away.
- **The judge.** The AI writes the reaction and suggests the hearts, and the code keeps them within the rules. A gift that matches two or more real interests earns at least 4, a generic gift at most 2, and a red herring gets 1. A note that shows you listened can add a heart.
- **Rate limit.** Each visitor's IP address gets 12 AI requests a minute and 80 an hour. Counts are kept in memory by each server instance, so this protects the quota from everyday overuse, not from a determined attacker.
- **Keys stay on the server.** API keys are only read in server code and are never sent to the browser.

## Tech stack

- **Next.js 16** (App Router), **React 19** and **TypeScript**
- **Phaser 3** for the walkable village
- **Tailwind CSS 4** for the interface
- **Zustand** for state shared between Phaser and React
- **Zod** for checking requests and AI answers
- **Groq** and **Google Gemini** for the AI
- **localStorage** for saved games, best scores and settings, with no database or accounts
- **Vercel** for hosting

The village's pixel art is all drawn in code, and the music box uses the Web Audio API.

## Run it locally

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/Christina-Moses/hot-chocolae.git
cd hot-chocolae
npm install
```

To use the AI, create a file called `.env.local` in the project folder:

```bash
GROQ_API_KEY=your_groq_key
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-flash-latest
```

Each service needs both its key and its model name. You can set up one, both or neither: without any keys, the game uses its offline engine. Git ignores `.env.local`, so your keys won't be committed.

Then start the game and open [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

## Copyright

The scripture text is from the King James Version, which is in the public domain. The fonts, Pixelify Sans and Nunito, are used under their open licences (SIL Open Font License 1.1).

The code may be viewed, but not copied, modified or redistributed without permission. See [LICENSE](LICENSE).

© 2026 Christina Moses. All rights reserved.
