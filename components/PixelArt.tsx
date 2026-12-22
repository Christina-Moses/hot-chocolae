import { characterFrame } from "@/game/art/characters";
import { ICONS, type IconName } from "@/game/art/icons";
import { INK } from "@/lib/palette";

type Rows = readonly (string | readonly string[])[];

/** Palette-indexed rows as a crisp SVG, sized in whole pixels per art pixel. */
export function PixelArt({ rows, scale }: { rows: Rows; scale: number }) {
  const width = rows[0].length;
  return (
    <svg
      aria-hidden
      width={width * scale}
      height={rows.length * scale}
      viewBox={`0 0 ${width} ${rows.length}`}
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

export function PixelIcon({ name, scale = 3 }: { name: IconName; scale?: number }) {
  return <PixelArt rows={ICONS[name]} scale={scale} />;
}

/** Head and shoulders of anyone in the village. */
export function Portrait({ character, scale = 5 }: { character: string; scale?: number }) {
  return (
    <div className="shrink-0 self-start overflow-hidden rounded-xl border-4 border-cocoa bg-snow-shadow">
      <PixelArt rows={characterFrame(character, "down", 0).cells.slice(0, 12)} scale={scale} />
    </div>
  );
}
