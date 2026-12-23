export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const ON_THE_SKY = ".home, .shell, .site-foot";
// These have a solid background, so no star shows through them.
const COVERED = ".panel, .terminal, .btn, .term-suggest button, script, style, canvas";

/** Every line of text that sits straight on the sky, in page coordinates. */
export function textBoxes(): Box[] {
  const boxes: Box[] = [];
  const range = document.createRange();
  for (const root of document.querySelectorAll(ON_THE_SKY)) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (!text.nodeValue?.trim() || text.parentElement?.closest(COVERED)) continue;
      range.selectNodeContents(text);
      for (const line of range.getClientRects()) {
        if (!line.width) continue;
        boxes.push({
          left: line.left + window.scrollX,
          right: line.right + window.scrollX,
          top: line.top + window.scrollY,
          bottom: line.bottom + window.scrollY,
        });
      }
    }
  }
  return boxes;
}

const EMPTY_PX = 8;
const FADE_PX = 14;
/** How far from text a point can be and still be dimmed by it. */
export const TEXT_REACH_PX = EMPTY_PX + FADE_PX;

/** 0 on or right beside text, rising to 1 at TEXT_REACH_PX away from it. */
export function clearance(boxes: Box[], x: number, y: number): number {
  let clear = 1;
  for (const box of boxes) {
    const gapX = Math.max(box.left - x, x - box.right, 0);
    const gapY = Math.max(box.top - y, y - box.bottom, 0);
    clear = Math.min(clear, (Math.max(gapX, gapY) - EMPTY_PX) / FADE_PX);
  }
  return clear;
}
