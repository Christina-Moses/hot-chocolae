/** A mug of hot chocolate that fills up with the Spill meter. */
export default function SpillMug({ spill, scale = 3, lid = false }: { spill: number; scale?: number; lid?: boolean }) {
  const level = Math.round((spill / 100) * 8);
  const full = spill >= 100;
  return (
    <svg
      aria-hidden
      width={15 * scale}
      height={13 * scale}
      viewBox="0 0 15 13"
      shapeRendering="crispEdges"
      className={`shrink-0 ${spill >= 70 ? "wobble" : ""}`}
    >
      <path d="M11 4h3v6h-3v-1h2v-4h-2z" fill="#FFF4E0" />
      <path d="M1 2h10v9h-1v1h-8v-1h-1z" fill="#FFF4E0" />
      <rect x={2} y={3} width={8} height={8} fill="#2E3A66" />
      <rect x={2} y={11 - level} width={8} height={level} fill="#6B3F2A" />
      {level > 0 && <rect x={2} y={11 - level} width={8} height={1} fill="#A86B47" />}
      {lid && <path d="M3 0h6v1h1v2h-8v-2h1z" fill="#FFFFFF" />}
      {lid && <path d="M2 2h8v1h-8zM8 1h1v1h-1z" fill="#E6D3B3" />}
      {full && <path d="M1 1h10v2h-10zM0 3h2v5h-1v2h-1zM8 3h1v4h-1zM10 3h2v6h-1v-2h-1z" fill="#6B3F2A" />}
    </svg>
  );
}
