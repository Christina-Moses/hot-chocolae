import { SECRETTE } from "./secrette";

export const MENU: [string, string][] = [
  ["Hot chocolae", "2 gold"],
  ["Hot chocolae, hold the tea", "2 gold"],
  ["Cinnamon bun, still warm", "1 gold"],
  ["Cinnamon bun, came out wonky", "free, go on"],
  ["Soup of whatever Bram had", "2 gold"],
];

/** Chalked at the bottom of the board, for whoever is behind the counter. */
export const REGULARS: [string, string][] = [
  ["Wren", "Anything in a cup with a lid"],
  ["Mistelle", "“Surprise me!” (she means it)"],
  ["S., 8:05 sharp", SECRETTE.usual?.order ?? ""],
  ["Pip", "Is not allowed seconds"],
];
