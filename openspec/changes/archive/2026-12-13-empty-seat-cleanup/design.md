## Context

Seats are kept on leave when the table has a seat count, or when any of the seat's zones hold cards (`seatLeave` pushes `vacated`). `removeSeat` refuses when any of the seat's zones hold cards, while `applySeatLimit` picks a removable seat by its hand alone, so it can pick a seat that `removeSeat` then refuses. `resolveVacated` already moves the hand and per-player copies to a chosen zone, but only while the seat is in `vacated`. Player rows are built from the table's seats in seat order (DeckTable player-row runs). Kicking is `table.kick` (hub) → `seatLeave` with reason kicked; guest removal already unloads the guest's private deck.

## Goals / Non-Goals

**Goals:** no ghost rows; a way to empty any empty seat; a refusal that says where; kicking can take private cards too.

**Non-Goals:** removing seats by hand (the seat count does that); undoing a clear; changing what happens when a player leaves on their own.

## Decisions

- **A: which rows hide.** A row is hidden when its seat has no player and none of its zones (hand and per-player copies) hold cards. It applies to every player-row run (all copies, a pinned seat's copy is still shown since someone chose it). The seat's zones stay; nothing changes in the state.
- **B: kick with private cards.** The kick confirm becomes a small sheet: "Remove Bill from the table?" with a checkbox "Also remove their private cards" (shown only when they have some on the table, checked by default). `table.kick` gets `withPrivate`; the server unloads their private deck (as the host's Remove does) before `seatLeave`.
- **D: clearSeat.** A host action `clearSeat { seat, to }` for a seat with no player: moves every card in the seat's zones to `to` face down, clears its `vacated` entry, logs "Alex cleared Bill's seat to Draw pile", and removes the seat when the table has open seating. `resolveVacated` with a zone does the same. Table settings shows, under Seats, each empty seat holding cards: "<name>'s seat holds N cards" with a pile picker and Clear.
- **Where kicking lives.** The Deckbound table had no Kick; the host's player menu (hold a player's chip) gets "Remove from the table", which opens the same choice. The old seat sheet keeps its Kick with the checkbox.
- **Seat count.** `applySeatLimit` treats a seat as removable only when none of its zones hold cards. When it can't reach the count, it fails with `Bill's seat still holds cards in <area> › <zone>` (the first zone holding cards and an area showing it; just the zone name when no area shows it).
- **Banner wording.** "Bill left with cards at their seat."

## Risks / Trade-offs

- **A hidden row can hide a drop target** → only seats with no cards and no player, where nothing is expected to land; the row appears as soon as anyone sits or cards arrive.
- **Clearing is a bulk move** → host only, logged, and it asks first.
