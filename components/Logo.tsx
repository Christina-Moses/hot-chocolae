/** "Hot Chocolate" with the t held, which leaves "Hot Chocolae". */
export default function Logo() {
  return (
    <h1 aria-label="Hot Chocolae: Hold the T(ea)" className="text-center font-pixel text-cream">
      <span aria-hidden className="block text-5xl font-semibold sm:text-7xl">
        Hot Chocola<span className="text-cranberry line-through opacity-50">t</span>e
      </span>
      <span aria-hidden className="mt-2 block text-xl text-lantern sm:text-2xl">Hold the T(ea)</span>
    </h1>
  );
}
