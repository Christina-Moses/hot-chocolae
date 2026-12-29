/** Four small things hidden around the Hollow, and the days with Mistelle that they bring back. */
export interface Memory {
  /** What was found. */
  name: string;
  title: string;
  /** Told one at a time. */
  lines: string[];
  /** The spot it is hidden at, and how many looks it takes. */
  spot: string;
  looks: number;
  /** Added to what the spot says, until it is found. */
  hint: string;
}

export const MEMORIES = {
  ticket: {
    name: "An old ticket stub", title: "The fair that wasn’t",
    spot: "home-chair", looks: 2, hint: "Something crinkles under the cushion.",
    lines: [
      "An old ticket stub. “Winter Fair. Admit two.” You’d forgotten you still had it.",
      "You were both eleven. It snowed so hard that the fair was called off, and nobody remembered to tell the two of you.",
      "So you had the whole field to yourselves, and one enormous toffee apple.",
    ],
  },
  photo: {
    name: "A faded photo", title: "Hello, over a wall",
    spot: "shop-shelf", looks: 2, hint: "One of the older books won’t quite close.",
    lines: [
      "A faded photo, kept between two pages. Two very small people, and one very large snowball.",
      "It was her first winter in the Hollow. You’d said hello over a wall.",
      "She talked until it got dark. You didn’t mind at all.",
    ],
  },
  letter: {
    name: "A letter in the snow", title: "Read out loud",
    spot: "letter", looks: 1, hint: "",
    lines: [
      "A letter, soft from the snow. It’s addressed to you, in purple ink, and it was never sent.",
      "She wrote it the winter you had a cold for three weeks, and she wasn’t allowed in.",
      "She read it to you through the window instead, very loudly. The whole street enjoyed it.",
    ],
  },
  bracelet: {
    name: "A knitted bracelet", title: "Snow over the doorstep",
    spot: "post-holes", looks: 2, hint: "Something is pushed right to the back.",
    lines: [
      "A knitted bracelet, in two colours that have never got along.",
      "You made one each at her kitchen table, the night the snow came up over the doorstep.",
      "Hers had eleven mistakes in it. She said that was how you could tell it was real.",
    ],
  },
} as const satisfies Record<string, Memory>;

/** How each memory ends: one thing she already loved back then. */
export const REMEMBERED: Record<string, string> = {
  gardening: "“One day I’ll have a balcony,” she said, “and everything on it will have a name.”",
  lanternPhotos: "“Don’t move! The light’s nearly right!” she said, holding up a camera made out of a matchbox.",
  northernLights: "“When I’m grown up, I’m going so far north that the sky turns green,” she said. She had already started saving.",
  cocoa: "“It needs more pepper,” she said, very seriously, over a cup of cocoa. It did.",
  fiddle: "She sang one of the old fiddle songs the whole way home, and did all three parts herself.",
  baking: "She’d baked something for the occasion. It was flat, and black at one end. She has never stopped trying.",
  journaling: "“I’m writing this down, so that it stays,” she said, and stuck a little piece of the day into her notebook.",
  skating: "“Watch this!” she said, and slid the whole length of the frozen lane on one foot.",
  reading: "She’d brought a storybook, two blankets and a lantern, just in case. She always has.",
  paperStars: "Her hands never stopped the whole time. When you got home, there was a tiny paper star in your pocket.",
  stargazing: "“That’s the Big Mitten,” she said, pointing straight up. “I know all of them. That one can be yours.”",
  thrifting: "“It’s not OLD, it’s got a past,” she said, about her coat, which had belonged to three other people.",
};
