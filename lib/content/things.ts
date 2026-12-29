/** Belongings that say something about their owner, for anyone who looks closely. */
export interface Thing {
  name: string;
  /** What the player sees. Never names the interest outright. */
  line: string;
}

/** One for every interest and herring, by topic. */
export const TOPIC_THINGS: Record<string, Thing> = {
  // Mistelle loves
  gardening: { name: "A swan-shaped watering can", line: "The label round its neck reads, “Basil: Tuesdays. Mint: when he asks nicely.”" },
  lanternPhotos: { name: "A string of tiny pegs", line: "Blurry little squares hang from it. Somebody has written “PERFECT!” under the blurriest." },
  northernLights: { name: "A heavy glass jar", line: "It’s full of small coins, with a wiggly green ribbon painted all the way round." },
  cocoa: { name: "A dented little tin", line: "Clove, cinnamon and a whisper of pepper. The lid is worn smooth from opening." },
  fiddle: { name: "A bundle of handwritten verses", line: "Eleven verses about snow and doorsteps, with every chorus underlined." },
  baking: { name: "A floury rolling pin", line: "There’s a note tucked under it: “Batch nine. Less fire.”" },
  journaling: { name: "A paste pot and a ticket stub", line: "The paste is still wet. “Tuesday: a really good day” is written along the stub." },
  skating: { name: "A long pair of laces", line: "White, frayed and still dripping. They’ve been out before breakfast." },
  reading: { name: "A very small blanket fort", line: "There’s a lamp inside, and a bookmark three pages from the end of something." },
  paperStars: { name: "A bowl of old receipts", line: "It was a fruit bowl once. Every receipt in it now has eight points." },
  stargazing: { name: "A chart in white chalk", line: "Eleven dots, joined up into a mitten. Beside it: “thumb in winter only!”" },
  thrifting: { name: "A lamp shaped like a goose", line: "Three price tags from three different owners hang on its foot. She has kept them all." },
  // Mistelle has, or can’t stand
  cameraStrap: { name: "A hand-stitched strap", line: "It hangs on its own brass hook, polished, like something that has already won." },
  candles: { name: "A bundle of scarves", line: "Somebody has wrapped a “Winter Cabin” candle in two of them, very tightly, and put it as far away as it will go." },
  mugs: { name: "A crowded little rack", line: "Thirty-one mugs in all, says the rota beside it, so that nobody feels left out." },
  tokens: { name: "A plain envelope", line: "There’s a round shop token inside. It has been used to stop something wobbling." },
  plushies: { name: "A bear with a ticket", line: "The ticket says “Waiting list: 14”. He’s being very patient about it." },
  lilies: { name: "A card from the florist", line: "“So sorry about the lilies. Get well soon!” Four tissues are folded inside." },
  // Sécrétte loves
  pens: { name: "A small blue bottle", line: "“Midnight Harbour.” The cork has been put back exactly straight." },
  records: { name: "A square of blue velvet", line: "For wiping dust from something round. One corner is embroidered: “Side B first.”" },
  crosswords: { name: "A square of newspaper", line: "Every box is filled in, in ink. In the margin: “nine minutes”." },
  evergreen: { name: "A tiny whisk", line: "Its ends are stained the green of a pine in the rain." },
  climbing: { name: "A tin of chalk", line: "Not the writing kind. There are four fingerprints in it, and a length of red cord." },
  plainDesign: { name: "A plain wooden bowl", line: "No pattern at all. Somebody has turned it over to admire the underneath." },
  foxes: { name: "A carved wooden fox", line: "He belongs on a board with some lanterns. Somebody has been carrying him in a pocket." },
  sourdough: { name: "A jar with a name tag", line: "“Gérard.” He bubbles when you lean closer." },
  birds: { name: "A grey feather", line: "It’s marking a page in a timetable. One line is ringed: “5 a.m., the pines.”" },
  shadowPlays: { name: "A paper bicycle", line: "It’s on a thin stick, and only makes sense in front of a lantern. It is somehow very sad." },
  // Sécrétte has, or can’t stand
  planner: { name: "A planner with a ribbon", line: "Every hour is filled in until next summer. The ribbon has been ironed." },
  clutter: { name: "A china robin", line: "There’s a note tied to it: “Kind of you. There is no room on the desk. S.”" },
  alcohol: { name: "A full glass of mulled wine", line: "Stone cold, without one sip gone. It’s been carried a long way to be put down politely." },
  earmuffs: { name: "Some very fine earmuffs", line: "Thick, spotless and initialled. The whole village goes silent when you hold one to your ear." },
  cute: { name: "A tiny knitted bear", line: "He’s been sat facing the wall. Gently, but facing the wall." },
};

/** Lovely, and no help at all. */
export const DETAILS: Record<string, Thing> = {
  glove: { name: "A single red glove", line: "Its other half is presumably having an adventure." },
  pineCone: { name: "A pine cone in a hat", line: "The hat fits perfectly. Somebody measured." },
  bell: { name: "A bell that doesn’t ring", line: "It looks as if it’s trying to remember something." },
  snowGlobe: { name: "A snow globe", line: "A tiny Hollow, with a tiny tree. If you squint, there’s a tiny you." },
  orange: { name: "Half an orange", line: "Somebody was interrupted at the best part." },
  key: { name: "A key with no label", line: "It’s warm, as though it has only just been put down." },
  top: { name: "A wooden spinning top", line: "One flick and it hums for ages. You wait politely until it’s done." },
  thimble: { name: "A thimble full of glitter", line: "Exactly full. Nobody dares to put it down, or to pick it up." },
  boat: { name: "A folded paper boat", line: "It has sailed at least one puddle, and is proud of it." },
  candyCane: { name: "A candy cane with a bite", line: "One bite, and then somebody thought better of it." },
  buttons: { name: "Three odd buttons", line: "Tied together with thread, so that none of them has to be lost alone." },
  robin: { name: "A clockwork robin", line: "Wind him up and he hops twice, then looks at you as if that was your idea." },
  sock: { name: "One striped sock", line: "Warm, clean and folded in half. There is no sign of the other." },
  whistle: { name: "A blue tin whistle", line: "It has one note, and nobody has ever asked for it twice." },
};
