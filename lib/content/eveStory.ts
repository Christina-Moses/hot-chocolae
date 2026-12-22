import type { StoryScene } from "@/game/art/story";

export const STORY_TITLE = "Do you know He loves you...?";
export const STORY_SOURCE = "Luke 2, KJV";
export const STORY_INVITATION =
  "Every Christmas Eve we tell the oldest Christmas story. Come, sit by the tree.";

export interface StoryPanel {
  scene: StoryScene;
  text: string;
  /** Set for scripture, left out for narration. */
  verse?: string;
}

/** Scripture is quoted from the King James Version. Do not reword it. */
export const STORY_PANELS: StoryPanel[] = [
  {
    scene: "stable",
    verse: "Luke 2:7",
    text: "And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.",
  },
  {
    scene: "shepherds",
    verse: "Luke 2:8",
    text: "And there were in the same country shepherds abiding in the field, keeping watch over their flock by night.",
  },
  {
    scene: "angel",
    verse: "Luke 2:10–11",
    text: "And the angel said unto them, Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people. For unto you is born this day in the city of David a Saviour, which is Christ the Lord.",
  },
  {
    scene: "host",
    verse: "Luke 2:14",
    text: "Glory to God in the highest, and on earth peace, good will toward men.",
  },
  {
    scene: "manger",
    verse: "Luke 2:16",
    text: "And they came with haste, and found Mary, and Joseph, and the babe lying in a manger.",
  },
  {
    scene: "pondering",
    verse: "Luke 2:19",
    text: "But Mary kept all these things, and pondered them in her heart.",
  },
  {
    scene: "star",
    text: "The very first Christmas gift wasn’t wrapped in paper. It was given in love, to everyone.",
  },
];

export const REASON_TITLE = "Why did Jesus come?";

export interface ReasonPanel {
  scene: StoryScene;
  text: string;
  scripture?: { text: string; verse: string };
}

export const REASON_PANELS: ReasonPanel[] = [
  {
    scene: "dawn",
    text: "From the beginning, God made us to know Him and be loved by Him. But all of us have gone our own way.",
    scripture: { text: "For all have sinned, and come short of the glory of God;", verse: "Romans 3:23, KJV" },
  },
  {
    scene: "apart",
    text: "Sin separates us from God, and it’s a debt we could never pay ourselves.",
  },
  {
    scene: "cross",
    text: "So God came to us in Jesus. The baby in the manger grew up, lived the life we couldn’t, and gave His life on the cross in our place.",
    scripture: {
      text: "But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.",
      verse: "Romans 5:8, KJV",
    },
  },
  {
    scene: "risen",
    text: "Three days later Jesus rose again, so that everyone who trusts in Jesus can be forgiven and brought back to God.",
    scripture: {
      text: "And all things are of God, who hath reconciled us to himself by Jesus Christ…",
      verse: "2 Corinthians 5:18, KJV",
    },
  },
  {
    scene: "gift",
    text: "Jesus is the greatest gift of all.",
    scripture: {
      text: "For the wages of sin is death; but the gift of God is eternal life through Jesus Christ our Lord.",
      verse: "Romans 6:23, KJV",
    },
  },
];

export const REASON_QUESTION = "Do you know God loves you?";
