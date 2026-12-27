/**
 * card-image-editing: finds a card photographed on a background. The border's colours are taken as the
 * background; pixels clearly different from them are the card. Returns the card's box, widened or heightened
 * to the card shape (5:7) around its centre, in the given image's pixels, or null when nothing stands out.
 */
export type Box = { x: number; y: number; w: number; h: number };
export const CARD_RATIO = 5 / 7;

export function autocrop(
  img: { width: number; height: number; data: ArrayLike<number> },
  border = 6,
): Box | null {
  const { width: W, height: H, data } = img;
  if (W < border * 3 || H < border * 3) return null;
  const px = (x: number, y: number) => {
    const i = (y * W + x) * 4;
    return [data[i], data[i + 1], data[i + 2]] as const;
  };
  // the background: mean and spread of the border pixels
  const samples: (readonly [number, number, number])[] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (x < border || y < border || x >= W - border || y >= H - border) samples.push(px(x, y));
  const mean = [0, 1, 2].map((c) => samples.reduce((s, p) => s + p[c], 0) / samples.length);
  const dist = (p: readonly number[]) => Math.hypot(p[0] - mean[0], p[1] - mean[1], p[2] - mean[2]);
  const sd = Math.sqrt(samples.reduce((s, p) => s + dist(p) ** 2, 0) / samples.length);
  const limit = Math.max(40, 3 * sd);
  // rows and columns where enough pixels stand out from the background
  const rows = new Array<number>(H).fill(0);
  const cols = new Array<number>(W).fill(0);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (dist(px(x, y)) > limit) {
        rows[y]++;
        cols[x]++;
      }
  const span = (counts: number[], len: number, other: number): [number, number] | null => {
    const min = Math.max(2, other * 0.02);
    // the longest run of rows (or columns) above the threshold: the card, not specks
    let best: [number, number] | null = null;
    let start = -1;
    for (let i = 0; i <= len; i++) {
      const on = i < len && counts[i] >= min;
      if (on && start < 0) start = i;
      if (!on && start >= 0) {
        if (!best || i - start > best[1] - best[0]) best = [start, i];
        start = -1;
      }
    }
    return best;
  };
  const ys = span(rows, H, W);
  const xs = span(cols, W, H);
  if (!xs || !ys) return null;
  let x = xs[0];
  let y = ys[0];
  let w = xs[1] - xs[0];
  let h = ys[1] - ys[0];
  if (w < W * 0.1 || h < H * 0.1) return null;
  // a little margin, then the card shape around the centre
  const pad = Math.round(Math.max(w, h) * 0.01);
  x -= pad;
  y -= pad;
  w += pad * 2;
  h += pad * 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (w / h > CARD_RATIO) h = w / CARD_RATIO;
  else w = h * CARD_RATIO;
  return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w: Math.round(w), h: Math.round(h) };
}
