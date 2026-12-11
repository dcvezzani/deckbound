## Context

`recordSetup` (shared/src/setups.ts) turns every loaded deck into a slot, private decks included, so a saved table gets a "Dave's cards" slot with Dave's private deck as its default, which nobody else can load. `pullPrivate` (reducer) makes a "Private cards" area if missing and a pile "<name>'s cards" in it as the deck's home; later new cards (`deckDefs`) land in that home. Setups already carry per-seat zones (kind `player`, a `group` shared by the copies) and areas.

## Goals / Non-Goals

**Goals:** a setup decides where private cards land; saving a table no longer makes broken slots.

**Non-Goals:** pulling anyone's cards in automatically (on apply or on join); private cards in fixed deals.

## Decisions

- **Content.** `SetupContent.privateHome?: key` names a setup zone. The editor offers the setup's zones (per-seat and shared, not text or counter zones) plus "Their own pile (Private cards area)" (unset).
- **Recording.** `recordSetup` leaves out decks with `private`, and zones that are a private deck's automatic home (the "<name>'s cards" piles in the private area). If a private deck's cards (most of them) sit in another zone, that zone's key (its group's, for a per-player zone) becomes `privateHome`. An area left with no zones after this is dropped.
- **On the table.** Applying a setup sets `settings.privateHome` to the table zone id, or for a per-seat zone to its group (e.g. `g3`); applying another setup replaces it. `pullPrivate` looks it up: a group gives the actor's copy (`${group}:${seatId}`); a zone id gives that zone. If found, it becomes the deck's `homeZoneId` and the cards go to its end, with no area or pile made; if missing (zone removed since), it falls back to today's pile.
- **Removing.** Removing a player's private cards (host action) takes the cards away and leaves the setup's zone in place; only an automatic pile is removed with them, as today.

## Risks / Trade-offs

- **A spectator who later sits** has a copy of the per-seat zone once seated, so pulling works as for anyone.
- **Old setups with a private-deck slot** → they still apply with that slot (its default deck can't be used by others, as today); re-saving or editing removes it.
