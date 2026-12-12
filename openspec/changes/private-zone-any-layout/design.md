## Context

`checkSetup` rejects a private zone that isn't `perSeat` with layout `pile`. Setups.tsx disables the layout select and the Per seat box for the private zone. At the table, a zone's kind can be changed in Edit, and `recordSetup` keeps the layout.

## Decisions

- **Allowed layouts.** pile, spread, column, free. Text holds no cards; counters is not offered in setups.
- **Message.** "\"<name>\" must be a per-seat Pile, Spread, Column or Free zone to hold private cards" for a wrong layout or a missing Per seat.
- **Editor.** The layout select is enabled for the private zone and omits Text; Per seat stays locked on.
- **Arrival.** New private cards go to the owner's copy as today; in a spread or column they are added at the end, as `deckDefs` already does with `push`.

## Risks / Trade-offs

- **Face of arriving cards** → the zone's own "Face on arrival" setting applies, as for any zone; private piles are face down by their layout today and a spread shows faces, which is what a player choosing a spread wants.
