import { PixelIcon } from "./PixelArt";

/** "Hot Chocolate" with the t held, which leaves "Hot Chocolae". */
export default function Logo() {
  return (
    <h1 aria-label="Hot Chocolae: Hold the T(ea)" className="text-center font-pixel text-cream">
      <span aria-hidden className="logo-shadow block text-5xl font-semibold sm:text-7xl">
        Hot Chocola
        <span className="relative inline-block">
          <span className="opacity-55">t</span>
          <span className="logo-strike" />
        </span>
        e
      </span>
      <span aria-hidden className="mt-3 flex items-center justify-center gap-3 text-xl text-lantern sm:text-2xl">
        <PixelIcon name="mug" />
        Hold the T(ea)
        <PixelIcon name="mug" />
      </span>
    </h1>
  );
}
