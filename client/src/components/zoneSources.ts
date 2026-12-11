import type { CardDef, TableView } from '@vct/shared';

/**
 * pick-colour-from-table: the table's zones (in board order) holding cards with an image whose face the viewer can
 * see, each with those cards' definitions in zone order. Only `known` cards carry a definition, so nothing hidden
 * can be offered. Per-player zones are named with their seat ("Hand · you", "Hand · Sam").
 */
export function zoneSources(
  view: Pick<TableView, 'zones' | 'decks' | 'seats' | 'me'>,
): { id: string; name: string; defs: CardDef[] }[] {
  const out: { id: string; name: string; defs: CardDef[] }[] = [];
  for (const z of view.zones) {
    const defs: CardDef[] = [];
    for (const c of z.cards) {
      if (!c.known || !c.deck || !c.def) continue;
      const def = view.decks.find((d) => d.id === c.deck)?.defs.find((d) => d.id === c.def);
      if (def?.frontImageId) defs.push(def);
    }
    if (!defs.length) continue;
    const seat = z.seatId ? view.seats.find((s) => s.id === z.seatId) : undefined;
    const who = seat ? (seat.id === view.me.seatId ? 'you' : seat.name) : '';
    out.push({ id: `z:${z.id}`, name: who ? `${z.name} · ${who}` : z.name, defs });
  }
  return out;
}
