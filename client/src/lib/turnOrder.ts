/**
 * turn-order-chips: occupied seats in turn order, starting at the active seat and
 * stepping in the turn direction with wrap-around (the walk the reducer's nextSeat uses).
 * Seat order when there is no active seat (real-time, or nobody's turn).
 */
export function turnOrder<S extends { id: string; playerId: string | null }>(
  seats: readonly S[],
  active: string | null,
  direction: 1 | -1,
): S[] {
  const start = active ? seats.findIndex((s) => s.id === active) : -1;
  if (start < 0) return seats.filter((s) => s.playerId);
  const n = seats.length;
  const out: S[] = [];
  for (let i = 0; i < n; i++) {
    const s = seats[(((start + i * direction) % n) + n) % n];
    if (s.playerId) out.push(s);
  }
  return out;
}
