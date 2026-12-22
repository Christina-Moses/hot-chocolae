import { ICONS, type IconName } from "@/game/art/icons";
import { INK } from "@/lib/palette";

/** One of the shared icons as a crisp SVG, sized in whole pixels per art pixel. */
export default function PixelIcon({ name, scale = 3 }: { name: IconName; scale?: number }) {
  const rows: readonly string[] = ICONS[name];
  return (
    <svg
      aria-hidden
      width={rows[0].length * scale}
      height={rows.length * scale}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      className="shrink-0"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ink, x) =>
          ink === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={INK[ink]} />,
        ),
      )}
    </svg>
  );
}
