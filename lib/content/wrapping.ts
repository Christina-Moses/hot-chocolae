/** What is on the wrapping table. Each paper and ribbon suits one thing somebody might love, and never says so. */
export interface Wrapping {
  id: string;
  name: string;
  line: string;
  /** The interest it suits. Null when it is only a nice bit of paper. */
  suits: string | null;
}

interface Table {
  papers: Wrapping[];
  ribbons: Wrapping[];
}

export const WRAPPINGS: Record<string, Table> = {
  mistelle: {
    papers: [
      { id: "leaves", name: "Leaf-print paper", line: "Pressed ferns, and one very enthusiastic sprout.", suits: "gardening" },
      { id: "ripples", name: "Green ripple paper", line: "Tilt it, and it moves like the sky a long way from here.", suits: "northernLights" },
      { id: "spice", name: "Clove-dotted paper", line: "Brown and warm. It makes you want to put the kettle on.", suits: "cocoa" },
      { id: "music", name: "Old sheet music", line: "A reel, with somebody’s toe-taps pencilled in underneath.", suits: "fiddle" },
      { id: "midnight", name: "Midnight paper", line: "Dark blue, and every dot is exactly where it should be.", suits: "stargazing" },
      { id: "pages", name: "Once-upon-a-time paper", line: "Printed with the first lines of forty different tales.", suits: "reading" },
    ],
    ribbons: [
      { id: "amber", name: "Amber ribbon", line: "It catches the light the way a street does, just after dusk.", suits: "lanternPhotos" },
      { id: "twine", name: "Bun-shop twine", line: "Red and white. It has tied up a thousand paper bags, all of them warm.", suits: "baking" },
      { id: "tickets", name: "Ticket-stub ribbon", line: "Like a roll of old tickets. Somebody might want to keep it afterwards.", suits: "journaling" },
      { id: "laces", name: "Silver laces", line: "Pulled good and tight, with a double bow. Mind your ankles.", suits: "skating" },
      { id: "garland", name: "A folded garland", line: "Tiny paper points on a thread. They must have taken all evening.", suits: "paperStars" },
      { id: "darned", name: "A ribbon with a past", line: "It’s been on at least five other presents. You can see every one of them.", suits: "thrifting" },
    ],
  },
  secrette: {
    papers: [
      { id: "plain", name: "Plain brown paper", line: "No pattern. Sharp corners. Nothing to add.", suits: "plainDesign" },
      { id: "squares", name: "Black and white squares", line: "Somebody has already filled in one across, in pencil.", suits: "crosswords" },
      { id: "rain", name: "Rainy street paper", line: "A lamp, a long wall, and one person leaving.", suits: "shadowPlays" },
      { id: "grooves", name: "Fine-ringed paper", line: "Thin black rings, going round and round to the middle.", suits: "records" },
      { id: "tracks", name: "Small tracks paper", line: "Whoever made these was up before anybody else.", suits: "birds" },
      { id: "bears", name: "Rosy bear paper", line: "Round bears with round cheeks. There are hundreds of them.", suits: null },
    ],
    ribbons: [
      { id: "ink", name: "Deep blue ribbon", line: "Exactly the blue that won’t come off your fingers.", suits: "pens" },
      { id: "moss", name: "Soft green cord", line: "The green of something made slowly, in a bowl.", suits: "evergreen" },
      { id: "rope", name: "Thin bright rope", line: "Rated for a great deal more than a present.", suits: "climbing" },
      { id: "russet", name: "Russet ribbon", line: "Two long ends, each with a white tip.", suits: "foxes" },
      { id: "linen", name: "A strip of linen", line: "Floury at one end. It was keeping something warm while it grew.", suits: "sourdough" },
      { id: "huge", name: "A very large bow", line: "There is more bow than box.", suits: null },
    ],
  },
};

/** The spool from the cottage, for a player who thought to pick it up. */
export const POCKET_RIBBON: Wrapping = { id: "pocket", name: "Your red ribbon", line: "From the spool in your pocket. Just enough left for one good bow.", suits: null };
