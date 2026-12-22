/** The eleven named colours from GAME_SPEC.md. Mirrored as CSS variables in app/globals.css. */
export const PALETTE = {
  night: "#1B2340",
  dusk: "#2E3A66",
  snow: "#EEF3FB",
  snowShadow: "#B9C6E3",
  cocoa: "#6B3F2A",
  cocoaLight: "#A86B47",
  cream: "#FFF4E0",
  lantern: "#FFC56B",
  cranberry: "#C2414B",
  pine: "#2F6B4F",
  aurora: "#7FE3C3",
} as const;

/** Single-character colour indices used by every sprite array. "." is transparent. */
export const INK: Record<string, string> = {
  n: PALETTE.night,
  d: PALETTE.dusk,
  s: PALETTE.snow,
  w: PALETTE.snowShadow,
  c: PALETTE.cocoa,
  l: PALETTE.cocoaLight,
  e: PALETTE.cream,
  y: PALETTE.lantern,
  r: PALETTE.cranberry,
  p: PALETTE.pine,
  a: PALETTE.aurora,
  // In-between shades of the colours above, for shading only.
  C: "#45281C",
  R: "#8E2C3B",
  P: "#1F4A3C",
  G: "#4C9068",
  D: "#4A5A94",
  g: "#8F9DC4",
  m: "#A3B0D2",
  i: "#A9D3EC",
  I: "#CFE8F6",
  E: "#E6D3B3",
  O: "#E8963F",
  // Skin tones.
  "1": "#F2C6A0",
  "2": "#C98B62",
  "3": "#9A5F3F",
};
