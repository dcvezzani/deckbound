import { create } from 'zustand';

/** point-out: how long a point shows. */
export const POINT_MS = 3000;

export interface Point {
  id: number;
  playerId: string;
  color: string;
  handles: string[];
  zone?: string;
  /** the pointer's hand, when the pointed cards are in it (for viewers who cannot see them) */
  hand?: string;
}

interface PointsState {
  points: Point[];
  add(p: Point): void;
  remove(id: number): void;
}

export const usePoints = create<PointsState>((set) => ({
  points: [],
  add: (p) => set((s) => ({ points: [...s.points.filter((x) => x.playerId !== p.playerId), p].slice(-8) })),
  remove: (id) => set((s) => ({ points: s.points.filter((p) => p.id !== id) })),
}));

let pointId = 0;
/** Show a point for POINT_MS (a newer point from the same player replaces it). */
export function showPoint(p: Omit<Point, 'id'>) {
  const id = ++pointId;
  usePoints.getState().add({ ...p, id });
  setTimeout(() => usePoints.getState().remove(id), POINT_MS);
  return id;
}
