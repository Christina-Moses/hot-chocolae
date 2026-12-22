import type { ComponentProps } from "react";

const TONES = {
  warm: "bg-lantern text-night border-cocoa",
  plain: "bg-cream text-cocoa border-cocoa",
  dusk: "bg-[#f6e0b9] text-cocoa border-cocoa",
};

export default function Button({
  tone = "warm",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: keyof typeof TONES }) {
  return <button type="button" className={`btn ${TONES[tone]} ${className}`} {...props} />;
}
