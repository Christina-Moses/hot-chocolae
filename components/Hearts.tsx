import { PixelIcon } from "./PixelArt";

export default function Hearts({ count, scale = 3, reveal = false }: { count: number; scale?: number; reveal?: boolean }) {
  return (
    <div role="img" aria-label={`${count} out of 5 hearts`} className="flex justify-center gap-1.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`${i < count ? "" : "opacity-20 grayscale"} ${reveal && i < count ? "heart-in" : ""}`}
          style={reveal ? { animationDelay: `${400 + i * 350}ms` } : undefined}
        >
          <PixelIcon name="heart" scale={scale} />
        </span>
      ))}
    </div>
  );
}
