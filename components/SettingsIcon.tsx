const SIZES = [32, 48, 64, 96, 128, 256];
const SRC_SET = SIZES.map((size) => `/icons/settings-icon-${size}.png ${size}w`).join(", ");

/** The gingerbread cog. The browser picks the drawing that matches the screen, so it stays sharp. */
export default function SettingsIcon({ small = false }: { small?: boolean }) {
  return (
    // Every size is drawn already, so there is nothing for next/image to do.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      draggable={false}
      src="/icons/settings-icon-64.png"
      srcSet={SRC_SET}
      sizes={small ? "32px" : "(min-width: 40rem) 64px, 48px"}
      className={small ? "size-[32px] shrink-0" : "size-[48px] sm:size-[64px]"}
    />
  );
}
