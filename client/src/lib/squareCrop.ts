/** dice-images: the square cut from a picture for a side of a die, in the turned picture's pixels. */
export type Square = { x: number; y: number; size: number };

/** Keeps the square inside a w × h picture, zoomed in at most 8 times. */
export function clampSquare({ x, y, size }: Square, w: number, h: number): Square {
  const most = Math.min(w, h);
  const s = Math.min(most, Math.max(8, most / 8, size));
  return { x: Math.min(w - s, Math.max(0, x)), y: Math.min(h - s, Math.max(0, y)), size: s };
}

/** A new size around the same middle. */
export function zoomSquare(q: Square, size: number, w: number, h: number): Square {
  const { size: s } = clampSquare({ ...q, size }, w, h);
  return clampSquare({ x: q.x + (q.size - s) / 2, y: q.y + (q.size - s) / 2, size: s }, w, h);
}

/** The same part of the picture after a quarter turn clockwise (the picture was h tall before it). */
export const turnSquare = (q: Square, h: number): Square => ({ x: h - (q.y + q.size), y: q.x, size: q.size });
