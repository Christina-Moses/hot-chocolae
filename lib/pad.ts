/**
 * Which way the on-screen pad or joystick is pushed, each from -1 to 1. A plain object, because the village
 * reads it every frame and nothing needs to re-render when it changes.
 */
export const pad = { right: 0, down: 0, jump: false };

export function pushPad(right: number, down: number): void {
  pad.right = right;
  pad.down = down;
}

/** Asks for a jump. Whichever scene is showing takes it on its next frame. */
export function pushJump(): void {
  pad.jump = true;
}
