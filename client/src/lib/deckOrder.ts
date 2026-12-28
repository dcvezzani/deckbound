/**
 * deck-selection-footer: move and duplicate several cards of a deck draft. Moving follows the zone bar's rule
 * (`groupOrder`): selected cards keep their order, and a scattered selection is first gathered.
 */
import { groupOrder } from '@vct/shared';

type To = { step: -1 | 1 } | { index: number };

export function moveCards<C extends { id: string }>(cards: C[], ids: string[], to: To): C[] {
  const byId = new Map(cards.map((c) => [c.id, c]));
  return groupOrder(
    cards.map((c) => c.id),
    ids,
    to,
  ).map((id) => byId.get(id)!);
}

/** Would the move change the order? */
export function movesAnything<C extends { id: string }>(cards: C[], ids: string[], to: To): boolean {
  return moveCards(cards, ids, to).some((c, i) => c !== cards[i]);
}

/** Each selected card's copy goes just after its original, named "<name> (copy)". */
export function duplicateCards<C extends { id: string; name: string }>(
  cards: C[],
  ids: string[],
  newId: () => string,
): { cards: C[]; copies: string[] } {
  const want = new Set(ids);
  const copies: string[] = [];
  const out: C[] = [];
  for (const c of cards) {
    out.push(c);
    if (!want.has(c.id)) continue;
    const copy = { ...structuredClone(c), id: newId(), name: `${c.name} (copy)`.slice(0, 100) };
    copies.push(copy.id);
    out.push(copy);
  }
  return { cards: out, copies };
}
