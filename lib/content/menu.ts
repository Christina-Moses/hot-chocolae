import { SECRETTE } from "./secrette";

export const MENU: [string, string][] = [
  ["Hot chocolae", "₹180"],
  ["Hot chocolae, hold the tea", "₹180"],
  ["Cinnamon bun, still warm", "₹90"],
  ["Cinnamon bun, came out wonky", "₹60"],
  ["Soup of whatever Bram had", "₹150"],
];

/** Chalked at the bottom of the board, for whoever is behind the counter. */
export const REGULARS: [string, string][] = [
  ["Wren", "Anything in a cup with a lid"],
  ["Mistelle", "“Surprise me!” (she means it)"],
  ["S., 8:05 sharp", SECRETTE.usual?.order ?? ""],
  ["Pip", "Is not allowed espresso"],
];
