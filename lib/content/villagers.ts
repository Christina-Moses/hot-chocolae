/** Everything the villagers say. "{name}" is whoever the player is shopping for, and "{place}" is where they are. */
import type { EventId } from "../events";

export interface VillagerTalk {
  /** The first time they meet: who they are, something from before, and a quirk. */
  intro: string;
  /** The first thing they say each day. */
  events: Record<EventId, string>;
  /** Their own life, for anyone who comes back for more. */
  life: string[];
  /** How they mention where somebody is, and that they have gone home. */
  sighting: string;
  awayLine: string;
  christmasLine: string;
  /** In Cocoa mode, once they know the player's name. */
  hello: string;
  /** Given a cookie, and once a postcard has reached them. */
  cookieLine: string;
  postcardLine: string;
  /** How a friend says it plainly. "{topic}" is a real interest, or the whole of a herring. */
  plainly: { real: string; herring: string };
}

export const VILLAGER_TALK = {
  bram: {
    intro: "Old Bram, love. I’m the baker. My grandmother had these ovens before me, and her grandmother before her. I’ve burned this same thumb every morning for forty years, and I’d miss it if I stopped.",
    events: {
      snow: "First proper snow of the year! Good for dough, is snow. Makes it think.",
      mail: "I’ve been sent somebody’s knitting pattern. Wren’s in a right muddle over there.",
      carols: "Hear the carols? I do the low part. Mostly I do the buns.",
      busy: "Everybody’s rushing today. You can’t rush a bun, mind. I’ve tried.",
      eve: "Big tree tonight, love, once the lamps are lit. I’ve a story to tell, and I’ve only forgotten the middle.",
    },
    life: [
      "Mind the ice. And save room for a cinnamon bun.",
      "Smell that? That’s the second batch. The first one was for me.",
      "I entered a loaf in a contest once. It came second. To another of my loaves.",
      "My knees say more snow by teatime. My knees are never wrong, only rude.",
      "I tried retiring. Lasted until about eleven in the morning.",
      "Pip wants to know why buns are round. I’ve been thinking about it for two days.",
    ],
    sighting: "Looking for {name}? Saw her {place}, not five minutes ago.",
    awayLine: "{name}? Home by now. Goes in at dusk and draws the curtains.",
    christmasLine: "Merry Christmas! Market’s open. Follow your nose, then your heart.",
    hello: "Come in out of the cold, {you}, love.",
    cookieLine: "From my own oven? Let’s see. Crisp edge, soft middle. Oh, love. I could retire tomorrow.",
    postcardLine: "Your postcard came! It’s up behind the till, next to the first bun I ever sold.",
    plainly: {
      real: "It’s {topic}, love. That’s what gets her out of bed in the morning. You didn’t hear it from me.",
      herring: "{name} {topic}, love. So save your gold. You didn’t hear it from me.",
    },
  },
  pip: {
    intro: "I’m Pip! I’m seven and three quarters! I made this sled out of a door. It was OUR door. I can’t whistle yet, so I just say the word “whistle”.",
    events: {
      snow: "It SNOWED! I was the first footprint! I went back and did it again to be sure!",
      mail: "I got a letter for a DENTIST today! I’m not a dentist! I wrote back anyway!",
      carols: "They’re singing in the square, and I do the loud bits! All of it is loud bits!",
      busy: "Everyone keeps saying “not now, Pip”. I’ve had nine not-nows and it’s not even lunch!",
      eve: "It’s TONIGHT! The big tree! I’m allowed to stay up until I fall over!",
    },
    life: [
      "This sled is the fastest in the whole village. Probably the world.",
      "I’m not allowed on the pond with the sled any more. Ask me why!",
      "The snowman winked at me. Nobody believes me!",
      "I’ve eaten nine snowflakes today. The big ones are best.",
      "I’ve got a wobbly tooth! I’m saving it for Christmas!",
      "I asked Bram why buns are round, and he went very quiet.",
    ],
    sighting: "{name}’s {place}! I waved and she waved back with BOTH hands!",
    awayLine: "{name}’s gone home! I said goodnight and she said, “Goodnight, Philip.” That’s not even my name!",
    christmasLine: "It’s CHRISTMAS! Go go go! The market’s got everything!",
    hello: "It’s {you}! Everyone, it’s {you}!",
    cookieLine: "For ME? A whole one? You’re my best grown-up. Don’t tell the others!",
    postcardLine: "I got POST! With my NAME on it! I’ve shown it to everyone and also to the snowman!",
    plainly: {
      real: "Okay, it’s a SECRET, but it’s {topic}! She told me, and I said I’d never tell anyone! Except you!",
      herring: "SECRET! {name} {topic}! So DON’T get her that! I nearly did!",
    },
  },
  wren: {
    intro: "Wren. I’m the post. I took the round over from my dad, along with his bag and his bad knee. I listen to every parcel before I deliver it. You’d be surprised how many of them hum.",
    events: {
      snow: "First snow, and forty-one parcels. Every one of them rattles.",
      mail: "Don’t ask about the post today. Half of it’s in the wrong boxes, and the other half is in the sack by my counter.",
      carols: "They want me to sing the high part. I deliver things. I don’t do high parts.",
      busy: "Last big round before Christmas. My bag’s heavier than I am.",
      eve: "Round’s done. I’m going to that tree tonight, and I’m going to sit down.",
    },
    life: [
      "Somebody addressed a letter to “The Moon”. I’m working on it.",
      "I never shake the parcels. I do listen to them.",
      "A goose followed me for six streets this morning. I think I’m its round now.",
      "My dad could tell who a letter was from by the smell. I can only do bakers.",
      "Four hundred doorsteps a day, and I’ve a favourite. It’s got a cat on it.",
      "I’ve had the same pencil behind my ear since spring. I went looking for it yesterday.",
    ],
    sighting: "{name} went by just now. She’s {place}, if you’re after her.",
    awayLine: "You’ve missed {name}. Home at six, every evening. I set my clock by her.",
    christmasLine: "Merry Christmas. Last delivery of the year is yours to make. Try the market.",
    hello: "{you}. No parcels today, just a hello.",
    cookieLine: "Oh! It’s still warm. I’ve carried other people’s parcels all day, and nobody ever hands me one.",
    postcardLine: "I delivered a card to myself this morning. I knocked and everything. Thank you.",
    plainly: {
      real: "I shouldn’t say, but I carry her parcels, and it’s {topic}. Every single time.",
      herring: "I shouldn’t say, but {name} {topic}. I’ve seen the parcels go back.",
    },
  },
  nutmeg: {
    intro: "Granny Nutmeg, duck. I’m nobody’s actual granny. I came here for one Christmas, sixty years ago, and I’m still waiting for a sleigh I like the look of. I make candles, and I name every one of them. This one’s Harold.",
    events: {
      snow: "Snow at last! I knew it was coming. Harold went out twice in the night.",
      mail: "Wren brought me a seed catalogue, duck. I’ve ordered a pear tree. It seemed rude not to.",
      carols: "Lovely singing, duck. I used to do a descant that could take the frost off a window.",
      busy: "All this dashing about! I’m eighty-two. I’ve never dashed, and I’ve never been late.",
      eve: "I’ve brought the big candle for tonight. She’s called Philippa, and she’s been looking forward to it.",
    },
    life: [
      "Beeswax, patience, and never let a draught know you’re worried.",
      "I skated to the next village once, for a bet. I won a ham.",
      "That scarf wants another row, duck. Come and see me in the spring.",
      "I sold a candle to a man who said he only wanted to look at it. He comes by to visit her.",
      "People tell me things. I think it’s the shawl.",
      "I had an argument with a goose this morning. We’ve agreed to leave it there.",
    ],
    sighting: "{name}, duck? She’s {place}. Lovely colour in her cheeks.",
    awayLine: "{name}’s gone in for the night, duck. Quite right too, in this cold.",
    christmasLine: "Merry Christmas, duck. Pick the one that made you think of her before you thought of the price.",
    hello: "There you are, {you}, duck.",
    cookieLine: "Oh, you good soul. I’ll have half now, and half at four in the morning when nobody’s looking.",
    postcardLine: "I had your card, duck. I’ve propped it up where Harold can see it.",
    plainly: {
      real: "I’m eighty-two, duck, and I’m never wrong. It’s {topic}. You mark my words.",
      herring: "{name} {topic}, duck. Give her that, and she’ll thank you beautifully and put it in a cupboard.",
    },
  },
  tobias: {
    intro: "Tobias Wick, lamplighter. Every lamp in the Hollow, every dusk, up and down the same old ladder. Between us, I took the job because I’m afraid of the dark. It’s worked out very well.",
    events: {
      snow: "Fresh snow. Marvellous stuff. You only need half the lamps when the ground does the rest.",
      mail: "A box of buttons came for me. I ordered wicks. I’ve never been so well fastened.",
      carols: "They sang under my ladder all morning. I didn’t like to come down in the middle of a verse.",
      busy: "Everyone’s in a hurry, and nobody looks up. I waved at eleven people.",
      eve: "I’ll have the tree lit by the time you get there. Every bulb. I’ve given them a talking-to.",
    },
    life: [
      "The lamp by the pond sulks when it’s windy. You have to go round the other side.",
      "I count them on the way out and again on the way home. Always the same number. It’s a relief every time.",
      "You can see right over the pines from the top of the ladder. There’s just more pines.",
      "I sleep with one lamp lit. It’s a professional matter.",
      "I dropped my hat from the ladder, and it landed on a gentleman. It suited him, so I let him have it.",
      "Moths are very good company, if you don’t mind the one topic.",
    ],
    sighting: "I saw her from the top of the ladder. {name}’s {place}.",
    awayLine: "{name}’s window is lit, so she’s home. I always check that one twice.",
    christmasLine: "Merry Christmas! The lamps are off, and it’s bright as anything. Best morning of the year.",
    hello: "Mind the ladder, {you}. Good to see you.",
    cookieLine: "For me? People usually only hand me things to change. I’ll eat it at the top, with the view.",
    postcardLine: "Your card came. I read it by three different lamps, to be sure. It’s good in all of them.",
    plainly: {
      real: "You see into every window from a ladder, whether you want to or not. In hers, it’s {topic}.",
      herring: "From a ladder, you see what people put away. {name} {topic}.",
    },
  },
  odette: {
    intro: "Odette. The bookshop’s mine. I used to sing in the city, until I read a sad story in the interval and couldn’t go back on. I cry at everything, so please don’t be too nice to me.",
    events: {
      snow: "The first snow. Every year I think I’ll be sensible about it. Do you have a handkerchief?",
      mail: "Somebody’s love letter came to me by mistake. I only read the envelope. It was a very good envelope.",
      carols: "They’ve reached the slow one. I’m fine. It’s only the third verse. I’m fine.",
      busy: "Six people ran into the shop, bought a book and ran out. Not one of them stopped to smell it.",
      eve: "Bram tells the story tonight. I’ve brought four handkerchiefs, and I’ve told Wren to bring four more.",
    },
    life: [
      "I’ve sorted the shelves by how much they made me cry. The top one needs a ladder.",
      "A customer asked for something cheerful. I gave them a cookbook, and we both wept.",
      "I still sing, but only to the record player. It has very kind manners.",
      "Someone left a pressed flower in chapter nine. I’ve been thinking about them all week.",
      "I tried a funny book once. The dog was so happy at the end. I was in pieces.",
      "Have you ever finished a book and then had to go and make soup, as if nothing had happened?",
    ],
    sighting: "{name}? She’s {place}. She looked so happy that I had to look away.",
    awayLine: "{name}’s gone home. She said goodnight to everyone by name. I’m not over it.",
    christmasLine: "Merry Christmas. Oh, look at you, all wrapped up. Go on, before I start.",
    hello: "Oh, {you}. You came to say hello. Don’t look at me.",
    cookieLine: "You made this? For me? No, no, I’m all right. It’s a very moving cookie.",
    postcardLine: "Your card. I’ve read it six times. It’s only one line long, and I needed to sit down.",
    plainly: {
      real: "It makes me well up just to say it. It’s {topic}. You should see her face.",
      herring: "Don’t be sad, but {name} {topic}. I found out the hard way. I wept.",
    },
  },
} satisfies Record<string, VillagerTalk>;

/** Bram says this once, in passing, and thinks nothing of it. */
export const RECIPE_ASIDE = "The cocoa at the café’s all right. It isn’t my grandmother’s, mind. Hers was written in arrows, like a dance. Got torn up and scattered, years back. Shame, that.";

export type VillagerId = keyof typeof VILLAGER_TALK;

/** The first hint anybody drops about a topic: something odd, and no idea why. */
export const VAGUE: Record<string, string> = {
  // Mistelle loves
  gardening: "She was crouched on that balcony for an age this morning. Muttering.",
  lanternPhotos: "She keeps stopping dead in the snow and squinting at things. I walked right into her.",
  northernLights: "She’s been counting her coins again. And smiling, which nobody does.",
  cocoa: "She sniffed my cup and pulled a face. Then she said sorry to the cup.",
  fiddle: "Her foot was tapping in the queue. There wasn’t any music.",
  baking: "There was something white in her hair, and it wasn’t snow.",
  journaling: "She asked me what day it was, and then she wrote down the answer.",
  skating: "She’s limping a bit. Happiest limp I ever saw.",
  reading: "She yawned at me five times, and it wasn’t even nine o’clock.",
  paperStars: "Her pockets rustle when she walks. Have you noticed?",
  stargazing: "She had snow all down her back yesterday. Only her back.",
  thrifting: "She went home with something under her arm, wrapped in newspaper. She does that a lot.",
  // Mistelle has, or can’t stand
  cameraStrap: "She was showing something off in the square. Ever so proud of it.",
  candles: "She came out of the market holding her nose.",
  mugs: "There was a lot of clinking from her kitchen. A LOT.",
  tokens: "She opened an envelope, and her face just sort of stayed where it was.",
  plushies: "I saw a lot of little eyes at her window. Gave me quite a turn.",
  lilies: "She was sneezing all the way down the lane. And she hasn’t got a cold.",
  // Sécrétte loves
  pens: "There was a blue smudge on her finger. On HER. She saw me notice.",
  records: "She put a finger to her lips when I knocked. Listening to something, I think.",
  crosswords: "She stopped in the middle of the street and said “Of course” to nobody.",
  evergreen: "She carries a little tin about with her. She’s never said what’s in it.",
  climbing: "She looked up at the clock tower for a long time. Not at the clock.",
  plainDesign: "She took the ribbon off a parcel before she’d carry it home.",
  foxes: "She was staring at the paving stones as if it was her turn.",
  sourdough: "She left the lantern party early. Something at home needed feeding, she said. She hasn’t got a cat.",
  birds: "She was up before the baker this morning. Standing very, very still.",
  shadowPlays: "She came home late on Thursday with wet eyes. She said it was the wind. There wasn’t any.",
  // Sécrétte has, or can’t stand
  planner: "Ask her what she’s doing a week on Tuesday. Go on. She’ll know.",
  clutter: "Somebody gave her a little something last winter. Nobody’s seen it since.",
  alcohol: "She held one full glass all night at the party. I watched it not go down.",
  earmuffs: "I said good morning, and nothing! Not rude. She just didn’t hear a thing.",
  cute: "Somebody showed her something sweet, and she looked at it as if it was a bill.",
};
