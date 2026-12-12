## Context

`pullPrivate` (reducer) homes a private deck in the owner's copy of `settings.privateGroup` when a setup made one; otherwise it makes a shared pile "<name>'s cards" in an area marked `private` (named "Private"). Per-player zones already exist: one copy per seat, made by `addZone` with `perPlayer`, new seats get copies (`addSeat`), and an area slot `<group>:*` shows every copy by player, `<group>` the viewed player's, `<group>:<seat>` one seat's. The server pulls late joiners in whenever `privateGroup` is set (`pullPrivateInto`).

## Goals / Non-Goals

**Goals:** every table uses one per-player private pile, so areas can show it per player; nothing else about pulling in changes.

**Non-Goals:** giving ordinary decks a copy per player; new controls for choosing copies (the existing Show zones from other areas choice covers it); converting tables that never pull in again.

## Decisions

- **Making the zone.** In `pullPrivate`, when `privateGroup` is unset: find or make the area marked `private` ("Private"), add a per-player pile zone "Private cards" in it with the slot `<group>:*` (every player's copy, by player), set `privateGroup`. Then home the deck in the owner's copy as setups do.
- **Converting named piles.** At that same moment, each private deck already homed in a shared pile moves to its owner's copy: the pile's cards keep their order, the deck's `homeZoneId` changes, and the shared pile is removed (and pruned from areas). A deck whose owner has no seat now keeps its shared pile.
- **Who is pulled in automatically.** A new `settings.privatePull`, set by `applySetup` when the setup has a private pile (cleared otherwise), replaces `privateGroup` as the server's test for pulling in late joiners and everyone on apply. A table that made its group by a pull keeps pulling in by choice.
- **Removing.** `unloadDeck` of a private deck removes its cards and the deck; the pile copy stays, empty, and so does the area (the old code removed only shared piles, so only the area rule changes: the Private area stays while it shows the private zone).
- **New cards.** `deckDefs` puts new cards in the deck's home; when that zone is gone (removed in Edit), it uses the owner's copy of `privateGroup` if any, else a new shared pile as today.
- **Seat changes.** The `seatJoin` rule that clears a departed owner's cards from the seat's private pile already keys on `privateGroup`, so it applies here too.
- **Recording.** `recordSetup` already records the `privateGroup` zone as the setup's private pile.

## Risks / Trade-offs

- **Empty piles stay after removing** → they are labelled per player and can be removed in Edit like any zone; a later pull makes them again only if they're gone.
- **Old tables change once** → only when someone pulls in again; cards keep their place in the pile.
