## Context

`recordSetup` (shared/src/setups.ts) turns every loaded deck into a slot, private decks included, so a saved table gets a "Dave's cards" slot with Dave's private deck as its default, which nobody else can load. `pullPrivate` (reducer) makes a "Private cards" area (marked `private`) if missing and a shared pile "<name>'s cards" in it as the deck's home; later new cards (`deckDefs`) land in that home. Setups already carry per-seat zones (a `group` shared by the seats' copies) and areas, including areas that show zones from other areas with copies ('all', a seat position, or the viewed player's).

## Goals / Non-Goals

**Goals:** a setup lays out players' private cards and fills them on apply; saving a table no longer makes broken slots.

**Non-Goals:** private cards in fixed deals; choosing a zone other than a pile for them; pulling in cards for spectators.

## Decisions

- **Content.** One per-seat pile zone in the setup carries `private: true` (named "Private cards", drawn per player like other per-player zones), and the area holding it carries `private: true` and is named "Private". The editor's "Include players' private cards" switch adds both (or removes them); other areas reference the pile through the existing area zone picker.
- **Applying.** `applySetup` builds zones and areas as today and records the private zone's group in `settings.privateGroup`, marking the area `private`. The server then, for each seated player with private cards, builds their table deck (`tableDeck`, as `pullPrivate` does) and applies `pullPrivate` on their behalf (actor `null`, owner the player), in seat order, after the setup. A player without cards is skipped, leaving their pile empty. Applying a setup without private cards clears `privateGroup`.
- **Players who join later.** A new seat already gets a copy of every per-player zone (`addSeat`), so a late joiner has a pile. After a successful `seatJoin` (not a guest) at a table with `privateGroup`, the server pulls in that player's private deck the same way as on apply, if they have cards and none of theirs is loaded yet (so a returning player isn't pulled in twice). Guests on a shared phone are table-only identities without saved private cards: their pile stays empty; "+ Private cards" finds no cards and opens the card maker, and a saved card goes through `pullPrivate` into their pile. Removing a guest (or the table closing) removes their private deck from the table with them.
- **Seats changing hands.** In `seatJoin`, when the seat's pile in `privateGroup` still holds private cards whose owner is not the joining player, those cards and their table deck are removed first (as the host's Remove does), so one player's pile never holds another's cards.
- **Pulling later.** `pullPrivate` checks `settings.privateGroup`: when the actor's copy `${group}:${seatId}` exists, it becomes the deck's `homeZoneId` and receives the cards; no area or pile is made. Otherwise it falls back to today's pile, in an area named "Private".
- **Recording.** `recordSetup` leaves out private decks as slots. If any are loaded, it adds one per-seat private pile zone and a private area named "Private" (taking the private area's place in tab order); every other area that shows some player's private pile records the per-seat zone with copies 'all' (or the viewed player's, when it showed only the viewer's). The automatic shared piles are not recorded as zones.
- **Removing.** Removing a player's private cards (host action) takes the cards away and leaves the setup's per-player pile in place; only an automatic pile is removed with them, as today.
- **The rename.** The area made by `pullPrivate` is named "Private"; existing tables keep their area's name. The "+ Private cards" button keeps its label.

## Risks / Trade-offs

- **Applying pulls in cards for people who didn't ask** → it is the host's setup choice, the cards are still marked as private cards, and the host can remove them as today.
- **Old setups with a private-deck slot** → they still apply with that slot (its default deck can't be used by others, as today); re-saving or editing removes it.
