/** Cards pinned to the board in the bookshop: a title, and what somebody wrote under it. */
export type Pick = [title: string, note: string];

/** By topic. For a herring, the card says why it went back. */
export const TOPIC_PICKS: Record<string, Pick> = {
  // Mistelle loves
  gardening: ["Basil, and Other Brave Things", "I read chapter four OUT LOUD to them!"],
  lanternPhotos: ["Blur: A Love Story", "Finally, somebody who understands low light!"],
  northernLights: ["One Ticket North", "I’ve worn out page nine. It’s the green one!"],
  cocoa: ["A Pinch of Clove", "He’s wrong about the pepper. I’ve written in the margin!"],
  fiddle: ["Eleven Verses for Three Strings", "I know them all. I was checking HIS!"],
  baking: ["Batch Ten", "Mine go wrong on a completely different page!"],
  journaling: ["What Happened on Tuesday", "Nothing happens, and he writes it ALL down. Perfect!"],
  skating: ["Falling, for Beginners", "I could have written this! I have the knees for it!"],
  reading: ["Just One More Chapter", "It wasn’t one. It was four in the morning!"],
  paperStars: ["Eight Points from One Sheet", "Sorry about page thirty. I needed the paper!"],
  stargazing: ["The Mitten, and Other Shapes", "Take it outside! Lie down! Trust me!"],
  thrifting: ["It Had a Past", "I chose this copy for the stain!"],
  // Mistelle has, or can’t stand
  cameraStrap: ["Straps of the World", "Bringing it back. Mine’s already the best one!"],
  candles: ["The Candle Maker’s Nose", "I had to read it at arm’s length!"],
  mugs: ["One Cup Is Enough", "My shelf agrees with him. My shelf is FULL!"],
  tokens: ["The Envelope", "It’s a shop token in the end. Saddest book I’ve ever read!"],
  plushies: ["The Bear Who Stayed", "Well, he can’t stay with me. There’s a queue!"],
  lilies: ["A Vase of Lilies", "I sneezed at the COVER!"],
  // Sécrétte loves
  pens: ["The Nib", "Right about ink. Wrong about paper."],
  records: ["Side B", "He understands the breath before the second tune."],
  crosswords: ["Nine Down", "I finished it in ink."],
  evergreen: ["Water, Not Quite Boiling", "The chapter on whisking is sound."],
  climbing: ["The North Face, Quietly", "He uses too much rope."],
  plainDesign: ["Less", "It could be shorter."],
  foxes: ["Six Moves", "The fox should have waited."],
  sourdough: ["Flour, Water, Patience", "Mine rose on the second reading."],
  birds: ["Five in the Morning, by the Pines", "The picture on page twelve is not a finch."],
  shadowPlays: ["Rain Behind a Paper Street", "I have been three times. It does not get happier."],
  // Sécrétte has, or can’t stand
  planner: ["The Year in Hours", "Returned. I already keep one. Mine is better."],
  clutter: ["A Hundred Little Ornaments", "Returned the same day. There is no room for a hundred."],
  alcohol: ["The Mulled Wine Companion", "Returned. I do not need the company."],
  earmuffs: ["On Keeping Warm Ears", "Returned. Mine are already excellent."],
  cute: ["Bunny’s Big Hat", "Why?"],
};

/** What everybody else is reading. No help at all, but good company. */
export const VILLAGER_PICKS: Record<string, Pick[]> = {
  bram: [
    ["The Loaf That Came Back", "Cried into the flour. Had to start again."],
    ["Butter: A Life", "Finally, a proper hero."],
    ["Forty Winters", "Good, but he never says what anybody had for tea."],
  ],
  pip: [
    ["Sleds of the Future", "Mine is faster than all of these."],
    ["How to Be a Snowman", "I’ve been practising. You didn’t notice, did you?"],
    ["Big Book of Teeth", "I’m lending it to Bram. For the buns."],
  ],
  wren: [
    ["Return to Sender", "I guessed the ending from the postmark."],
    ["A Letter to the Moon", "Not enough postage. Lovely, though."],
    ["Knots and String", "I read it on my round. Twice round, in fact."],
  ],
  nutmeg: [
    ["The Wick and the Wax", "He’s got the wax right. Bless him, he’s no idea about wicks."],
    ["Never Trust a Goose", "Should be taught in schools, duck."],
    ["Sixty Winters Away", "I meant to skip to the end. I’m glad I didn’t."],
  ],
  tobias: [
    ["Ladders of the North", "Gripping. I held on the whole way through."],
    ["What the Moth Said", "Mostly “lamp”. Still, very moving."],
    ["The Long, Dark Night", "I didn’t open it. I liked the cover in daylight."],
  ],
  odette: [
    ["The Lighthouse Keeper’s Soup", "Bring a handkerchief. Bring a spoon."],
    ["One Hundred Happy Endings", "I cried at ninety-four of them."],
    ["A Dog Called Tuesday", "He’s FINE. He’s fine the whole way through. I still wept."],
  ],
};
