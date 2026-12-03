# Design

## Context

Zones render at one card width per screen size (`--card-w` on `.dk-zone`). Area slots already distinguish every-player copies (`<group>:*`); `areaItems` returns one `group` item per such slot, rendered as a block of rows per seat.

## Goals / Non-Goals

**Goals:** a compact flag stored with the zone; a by-player block for runs of every-player slots; multi-select when showing zones from other areas.

**Non-Goals:** per-player card sizes chosen by each viewer; collapsing rows.

## Decisions

- **`compact` on the zone, not on the slot.** Stored as `Zone.compact?: true`, set by `zoneAdd`/`zoneUpdate`, applied to every copy of a per-player zone, sent in `ZoneView`, saved in setups. Alternative: per area slot; rejected because compactness is about the zone's content and setups already describe zones.
- **Runs merge on the client.** `areaItems` merges consecutive `group` items into one `players` item `{ slots, zonesBySeat }`. Each column is a normal zone renderer with `compact` forced on, so drops, lenses, fans and selection keep working. Edit mode lists the run's zones in the block header, each with its own move and remove buttons addressing its slot.
- **Multi-select show.** The sheet keeps a set of ticked zones (in their source areas' order) and one copies choice; confirming sends one `slotAdd` per zone in order and reports any that were already there.
- **Compact size.** `--card-w: 34px` on phones (44px on wide screens), columns' overlap reduced, fit width.

## Risks / Trade-offs

- [Small drop targets on phones] → the drop lens opens under the finger at normal size, so precise placement still works.
