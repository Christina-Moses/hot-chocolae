/** About as much as fits in the text bar without crowding it. */
const LINE_LENGTH = 80;

/** Splits what someone says into lines, shown one at a time. Never breaks a sentence. */
export function speechLines(text: string): string[] {
  const sentences = text.match(/[^.!?…]*[.!?…]+[.!?…”’")]*(?:\s+|$)|[^.!?…]+$/g) ?? [text];
  const lines: string[] = [];
  for (const sentence of sentences) {
    const last = lines.at(-1);
    // A lower-case start means the sentence carries on: “Quiet,” she said.
    const joins = last !== undefined && (last + sentence.trim()).length < LINE_LENGTH;
    if (last !== undefined && (joins || /^[a-z,—]/.test(sentence))) lines[lines.length - 1] = `${last} ${sentence.trim()}`;
    else lines.push(sentence.trim());
  }
  return lines.filter(Boolean);
}
