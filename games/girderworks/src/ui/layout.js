// Fixed panel sizes in UI units; the play area is whatever is left between them.

export const TOP_BAR = 66;
export const BOTTOM_BAR = 96;
export const LEFT_BAR = 96;
export const RIGHT_BAR = 156;

export function PLAY_AREA(size) {
  return { x: LEFT_BAR, y: TOP_BAR, w: size.w - LEFT_BAR - RIGHT_BAR, h: size.h - TOP_BAR - BOTTOM_BAR };
}
