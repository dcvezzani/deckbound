## Context

`move` resolves the carried ids (in the order the client sends: each source zone's order, a pile's from its top) and `insert` splices them at the destination index (a pile's default is 0, its top). So for a pile, the first id lands on top. A hand, spread or column draws its last card on top of the overlap, and a free zone draws its last card in front, so their first card (leftmost, or backmost) lands on top: the wrong way up.

## Decisions

- **Order for a pile destination:** before `insert`, when the destination is a pile and more than one card moves, the ids are reversed as a whole, then each contiguous run of ids that came from the same pile is reversed back. Cards from hands, spreads, columns and free zones end with their drawn-on-top card first (on top); cards from a pile keep top-first. With one source zone this is simply "reverse unless the source is a pile".
- **Everything else is unchanged:** non-pile destinations keep the carried order (dealing from a pile into a spread still puts the old top card leftmost); single-card moves are unaffected; the log text, undo and the `positions` record are untouched.
- **Where:** the reducer (shared), so every path that moves a group onto a pile (drag, drop on a chip into a pile-layout hand is not a pile; selection bar Move to…) behaves the same, and the server is the single source of truth.

- **Earlier tests:** the reverse-order change's unit tests encoded the old stacking (a hand's first card on top, Reverse first for the other way). No spec stated it; those tests now expect the new stacking, and Reverse before moving gives the old one.

## Risks / Trade-offs

- A player used to the old order sees the opposite stacking after gathering a hand; the new order matches what they see before letting go.
- A multi-zone selection is ordered per source run; the runs keep their relative order, reversed as a whole, which keeps the last-drawn source's cards on top.
