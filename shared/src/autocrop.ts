/**
 * card-image-editing: finds a card photographed on a background. The border's colours are taken as the
 * background; pixels clearly different from them are the card. Returns the card's own box (a 1% margin,
 * kept inside the picture) in the given image's pixels, or null when nothing stands out. Callers centre it in
 * the card shape (CARD_RATIO, 5:7) with transparent space around it.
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
  const on = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (dist(at(x, y)) > limit) {
        on[y * W + x] = 1;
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
  let ys: [number, number] | null = span(rows);
  let xs: [number, number] | null = span(cols);
  if (!xs || !ys) return null;
  /**
   * The card's outline: a stretch of the card that matches the background (a pale sky on a silver cloth) still
   * has the card's edges on both sides. A row whose pixels stand out near both side edges of the column span
   * counts as part of the card however empty it is between them (and likewise a column, by the top and bottom
   * edges of the row span).
   */
  const hit = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) if (on[y * W + x]) return true;
    return false;
  };
  const outlined = (counts: number[], edged: (i: number) => boolean) => {
    const full = Math.max(...counts);
    return counts.map((n, i) => (edged(i) ? Math.max(n, full) : n));
  };
  for (let pass = 0; pass < 2; pass++) {
    const [ax, bx]: [number, number] = xs;
    const bw = Math.max(2, Math.round((bx - ax) * 0.05));
    ys = span(outlined(rows, (y) => hit(ax - bw, ax + bw, y, y + 1) && hit(bx - bw, bx + bw, y, y + 1))) ?? ys;
    const [ay, by]: [number, number] = ys;
    const bh = Math.max(2, Math.round((by - ay) * 0.05));
    xs = span(outlined(cols, (x) => hit(x, x + 1, ay - bh, ay + bh) && hit(x, x + 1, by - bh, by + bh))) ?? xs;
  }
  const x = xs[0];
  const y = ys[0];
  const w = xs[1] - xs[0];
  const h = ys[1] - ys[0];
  if (w < W * 0.1 || h < H * 0.1) return null;
  // a little margin; the box is the card's own shape (the editor centres it in the card)
  const pad = Math.round(Math.max(w, h) * 0.01);
  const x0 = Math.max(0, x - pad);
  const y0 = Math.max(0, y - pad);
  return { x: x0, y: y0, w: Math.min(W, x + w + pad) - x0, h: Math.min(H, y + h + pad) - y0 };
}
