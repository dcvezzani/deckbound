## Why

On the table, other players' moves just happen: a card vanishes from one place and appears in another. Watching the screen, a player cannot tell who moved a card, where it came from or where it went. The server already sends every move with its actor and its source and destination zones, but the table only animates shuffles.

## What Changes

- **Cards fly:** when another player moves or deals cards, each card slides from where it was to where it lands, slow enough to follow (about 600 ms). Many cards go out one after another, the whole batch finishing in about a second.
- **Who moved it:** a name tag in the mover's color rides with the cards, and the destination zone's border glows that color for a moment.
- **Stand-ins for places off screen:** a card going to or coming from another player's hand flies from or to that player's chip; a zone in another area flies from or to that area's tab; with neither visible (header folded), only the glow and name show at the visible end.
- **One's own moves:** a dragged card does not fly (it is already where it was dropped); moves made with buttons (Move sheet, Draw, Deal, Take) animate without a name tag.
- **Reduced motion:** no flight; the destination glows and the name shows there.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: moves and deals by other players are animated, with who moved them and stand-ins for places off screen.

## Impact

- client/src/deck/anims.ts: play `move` and `deal` animation events (today only `shuffle`): capture card positions before each table update, fly cards after it, stand-ins, name tag, glow, stagger, reduced motion.
- client/src/deck/DeckTable.tsx / deck.css: hooks for chip and area-tab positions (`data-seat`, `data-area` attributes), the flight layer and glow styles.
- No server or protocol change: `AnimView` already carries actor, zones and old/new handles (hidden cards included).
