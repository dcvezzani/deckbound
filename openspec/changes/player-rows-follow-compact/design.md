## Context

`PlayersBlock` renders each copy with `ZoneBox … short forceCompact`, and `.dk-player-zones` is a grid of `minmax(42px, 1fr)` cells, so every zone gets one narrow cell. Outside player rows, `.dk-board` lays zones out by Kind and width (piles and columns take what they need, others a full row, `w-fit`/`half`/`full`), and compact zones sit close together (`.dk-compact-run`).

## Decisions

- **Drop `forceCompact`.** A copy in a player row is compact when the zone is.
- **Row layout.** `.dk-player-zones` becomes a wrapping flex row like the board: compact zones keep their narrow column (the grid's 42 px minimum, so seven still fit across a phone when all are compact); a pile or column takes its own width; a spread or free zone takes the rest of the line (full row) unless its width is fit or half, as on the board.
- **Header.** In a player row the name may shrink with an ellipsis and the count stays after it, never over it.
- **Overlapped runs** (`OverlapGroup`) are unchanged.
- **No data change.** Existing zones keep their Compact setting; nothing is migrated (accepted: they now draw at full size in player rows until marked Compact).

## Risks / Trade-offs

- **Taller rows** → accepted; Compact keeps zones small.
