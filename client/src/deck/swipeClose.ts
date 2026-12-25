/**
 * swipe-down-panels: when a downward drag on a footer panel closes it. Pure, apart from reading scroll positions.
 */

/** Let go past a third of the panel's height, or flicked down (fast and not tiny). */
export function shouldClose(dy: number, height: number, velocity: number): boolean {
  return dy > height / 3 || (velocity > 0.6 && dy > 30);
}

/** Whether the scrolling element under the finger (between `target` and `root`) is at its top; true if none scrolls. */
export function scrollerAtTop(target: Element, root: Element): boolean {
  for (let el: Element | null = target; el && el !== root.parentElement; el = el.parentElement) {
    const h = el as HTMLElement;
    if (h.scrollHeight > h.clientHeight + 1) {
      const oy = getComputedStyle(h).overflowY;
      if (oy === 'auto' || oy === 'scroll') return h.scrollTop <= 0;
    }
    if (el === root) break;
  }
  return true;
}

/** Controls a drag must never start on. */
// log-rewind: a log entry that can be gone back to is a button, but a swipe may start on it
export const NO_DRAG = 'input, textarea, select, button:not(.dk-log-go), a, [contenteditable="true"]';
