## Context

- `.dk-zones` is a wrapping flex row. A compact zone has `flex: 0 0 auto`, so its width is that of all its dice in one row, and the line breaks before it when that doesn't fit. Compact also overrides the Width setting.
- Compact zones next to each other are gathered in a `.dk-compact-run`, which breaks as one block.
- A compact die takes 40 px. On a 375 px phone, two piles leave about 165 px, enough for 3 dice (about 138 px with the zone's padding).

## Goals / Non-Goals

**Goals:** no empty space beside piles when the dice could use it.

**Non-Goals:** a setting for dice per row, moving zones out of their order, the same for other kinds of zones, smaller dice.

## Decisions

### Let the line break at 3 dice, then grow
A compact dice zone with 4 to 9 dice gets a flex basis of 3 dice, may grow, and is at most as wide as all its dice in one row. The browser then puts it on a line when 3 dice fit there and gives it the rest of the line. No measuring in code, and it follows any screen width.

*Alternative:* measuring the free space and setting the number of columns. Rejected: more code, and it lags behind while resizing.

### Zones after it may join too
With this rule a small zone after the dice can sit beside them as well, for example when the dice come first in the area. It fills the same kind of gap, and preventing it would need measuring.

### From 10 dice, as before
At 3 in a row, 10 dice make 4 rows, taller than a pile, and would push down what follows. 9 dice make 3 rows.

### Not in compact runs
A compact dice zone doesn't join a run of compact zones, because the run breaks as a block. The neighbors around it keep their own runs.

### Player rows and editing
Dice in a player's row follow the same rule. While an area is edited, the header needs room for its buttons, so the basis is the header's width when that is larger; the zone may then take its own line until editing ends.

## Risks / Trade-offs

- [The dice's rows differ between devices] → as with cards in spreads; nothing refers to a die by its place.
- [A long zone name beside the Roll button] → the name is shortened, as it is now.
- [The zone moves when Edit is turned on] → only when its buttons don't fit; order and content stay.

## As built

- `fillsLine` in `client/src/deck/store.ts` decides which zones do this: compact, 4 to 9 dice. `ZoneBox` marks them with the class `fills`; the rest is CSS (basis 138 px, growing up to `max-content`).
- Only these zones stay out of compact runs. Compact zones with fewer or more dice join them as before.
- While editing, the zone's smallest width is its header's, so its buttons always fit.
