/**
 * Which way the on-screen pad is pushed. A plain object, because the village
 * reads it every frame and nothing needs to re-render when it changes.
 */
export const pad = { right: 0, down: 0 };

export function pushPad(right: number, down: number): void {
  pad.right = right;
  pad.down = down;
}
