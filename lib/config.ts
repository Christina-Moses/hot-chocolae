/** Days before Christmas on each level. Schedules, prologues and Christmas Eve all follow these. */
export const DAYS_PER_LEVEL = { mistelle: 5, secrette: 3 };

/** How much can be said in one conversation. */
export const MESSAGES_PER_CHAT = 3;

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** "Five days", or "one day". */
export const daysInWords = (days: number, capital = false): string => {
  const word = WORDS[days] ?? String(days);
  return `${capital ? word[0].toUpperCase() + word.slice(1) : word} ${days === 1 ? "day" : "days"}`;
};
