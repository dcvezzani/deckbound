# Design

## Context

`areaItems` (`client/src/deck/store.ts`) turns each slot into an item: a shared zone, a viewed copy and a pinned copy become `{ kind: 'zone' }`, and an every-player slot becomes `{ kind: 'group' }`. Only consecutive groups merge into `{ kind: 'players', groups }`, which `PlayersBlock` draws as one row per seat with compact columns (`ZoneBox short forceCompact`) and per-slot edit controls.

## Goals / Non-Goals

**Goals:** one rendering for every per-player copies form; edit controls keep working per slot.

**Non-Goals:** changing how slots are stored or added, the copies menu, or shared zones' look.

## Decisions

- **A player block is a run of per-player slots, each with the copies it shows.** Every per-player slot becomes a group `{ slot, name, zones }`: every player's copies for `P1:*`, the shown seat's copy for `P1`, the pinned seat's copy for `P1:<seat>`. Consecutive groups merge into one `players` block, as today. Shared zones (`kind: 'zone'`) break runs.
- **Rows come from the zones, not the slots.** `PlayersBlock` already collects the seats present in its groups and sorts them by seat order, then gives each row the zones whose `seatId` matches, in group order. A viewed-copy-only block therefore has a single row (the shown seat), and a mixed block has one row per seat present. The row header (color, name, hand count) is unchanged.
- **Edit controls stay per slot.** Edit mode already lists one chip per group with move and remove controls bound to the group's slot; the slot string is kept exactly (`P1`, `P1:*`, `P1:<seat>`), so move and remove act on the right slot.
- **`owned` goes away.** `{ kind: 'zone', owned: true }` existed only to draw the pinned copy's strip and long title; the row now does that, so per-player zones never render as plain zones.
- **Alternative considered:** a separate single-row component for viewed copies (rejected: identical look and behaviour, and mixed runs would need both).

## Risks / Trade-offs

- [Existing tests and muscle memory look for "Dave's P1" titles] -> the zone's accessible name keeps the player ("Dave's P1") while the visible title is short, the same as every-player columns today; e2e lookups by region name keep working.
- [A lone per-player spread or pile becomes compact] -> by design (consistency); the row still opens fans, the lens and full view as before.
