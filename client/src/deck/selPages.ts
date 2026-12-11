/**
 * selection-bar-pages: splits the selection toolbar's actions (in order) into pages that fit one line.
 * `widths` are the actions' widths including the gap after each; `room` is the line's space for actions;
 * `moreWidth` is More…'s width with its gap. Everything fitting gives one page (and no More…); otherwise each
 * page fills `room - moreWidth`, and an action wider than that still gets a page of its own.
 */
export function pagesFor(widths: number[], room: number, moreWidth: number): number[][] {
  const all = widths.map((_, i) => i);
  if (widths.reduce((a, b) => a + b, 0) <= room) return [all];
  const fit = room - moreWidth;
  const pages: number[][] = [];
  let cur: number[] = [];
  let used = 0;
  for (const i of all) {
    if (cur.length && used + widths[i] > fit) {
      pages.push(cur);
      cur = [];
      used = 0;
    }
    cur.push(i);
    used += widths[i];
  }
  if (cur.length) pages.push(cur);
  return pages;
}
