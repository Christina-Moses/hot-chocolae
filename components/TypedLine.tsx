/** A line being written out. The rest keeps its place, so nothing jumps about. Screen readers get it whole. */
export default function TypedLine({ text, shown }: { text: string; shown: number }) {
  return (
    <p aria-live="polite" className="mt-1 min-h-11 leading-snug">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, shown)}
        <span className="invisible">{text.slice(shown)}</span>
      </span>
    </p>
  );
}
