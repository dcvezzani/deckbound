/**
 * card-image-editing: finds a card photographed on a background. The border's colours are taken as the
 * background; pixels clearly different from them are the card. Returns the card's box, widened or heightened
 * to the card shape (5:7) around its centre, in the given image's pixels, or null when nothing stands out.
 */
export type Box = { x: number; y: number; w: number; h: number };
export const CARD_RATIO = 5 / 7;

const median = (a: number[]) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? b[b.length >> 1] : 0;
};

export function autocrop(
  img: { width: number; height: number; data: ArrayLike<number> },
  border = 3,
): Box | null {
  const { width: W, height: H, data } = img;
  if (W < 24 || H < 24) return null;
  // a 3×3 blur first, so a woven or grainy background reads as one colour
  const sm = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            sum += data[(yy * W + xx) * 4 + c];
            n++;
          }
        sm[(y * W + x) * 3 + c] = sum / n;
      }
  const at = (x: number, y: number) => (y * W + x) * 3;
  // the background: the median colour of a thin strip round the edge, and the median spread from it. Medians,
  // so a card reaching into the strip in places does not throw it off.
  const edge: number[] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (x < border || y < border || x >= W - border || y >= H - border) edge.push(at(x, y));
  const bg = [0, 1, 2].map((c) => median(edge.map((i) => sm[i + c])));
  const dist = (i: number) => Math.hypot(sm[i] - bg[0], sm[i + 1] - bg[1], sm[i + 2] - bg[2]);
  const spread = median(edge.map(dist));
  const limit = Math.min(110, Math.max(36, 4 * spread));
  // rows and columns where pixels stand out from the background
  const rows = new Array<number>(H).fill(0);
  const cols = new Array<number>(W).fill(0);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (dist(at(x, y)) > limit) {
        rows[y]++;
        cols[x]++;
      }
  /**
   * Rows (or columns) at least 15% as full as the fullest one, joined across small gaps (a pale stretch of the
   * card that matches the background); the longest stretch is the card, not specks.
   */
  const span = (counts: number[]): [number, number] | null => {
    const min = Math.max(2, Math.max(...counts) * 0.15);
    const gap = Math.max(2, Math.round(counts.length * 0.04));
    const runs: [number, number][] = [];
    let start = -1;
    for (let i = 0; i <= counts.length; i++) {
      const on = i < counts.length && counts[i] >= min;
      if (on && start < 0) start = i;
      if (!on && start >= 0) {
        const last = runs[runs.length - 1];
        if (last && start - last[1] <= gap) last[1] = i;
        else runs.push([start, i]);
        start = -1;
      }
    }
    return runs.reduce<[number, number] | null>((b, r) => (!b || r[1] - r[0] > b[1] - b[0] ? r : b), null);
  };
  const ys = span(rows);
  const xs = span(cols);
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
