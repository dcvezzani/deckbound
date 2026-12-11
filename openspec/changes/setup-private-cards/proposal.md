## Why

A setup can't include players' private cards. Saving a table that has private cards pulled in records each private deck as an ordinary deck slot ("Dave's cards"), which nobody else can load and which shows as a broken slot in the editor; and a host can't lay out where private cards live, or show them in another area, so every table has to be arranged again by hand.

## What Changes

- **A private deck for each player:** a setup can include players' private cards: a per-player pile in an area named **Private**, one pile per seated player. Applying the setup pulls in each seated player's private cards into their own pile (a player with none gets an empty pile).
- **Players who join later:** a remote player who sits down later gets their own pile (as with any per-player zone) and their private cards are pulled into it as they sit down. A guest added on a shared phone is treated the same way: their new private deck (with its starter card, see private-starter-card) is pulled into their pile, and anything they make later lands there too and leaves with the guest. A player who comes back to their old seat finds their cards still there, and is never pulled in twice. When someone else takes a seat whose pile still holds a departed player's private cards, those cards leave the table first.
- **Shown elsewhere too:** like any per-player zone, the private pile can also be shown in another area with "Show zones from other areas" (the viewed player's, every player's, or one seat's), and the setup keeps that.
- **"Private" everywhere:** the area private cards arrive in is named **Private** instead of "Private cards", at every table (existing tables keep their area's current name).
- **Saving a table:** private decks are no longer recorded as deck slots. If private cards are pulled in, the setup records "Include players' private cards" with the Private area and wherever else the piles are shown.
- **Setup editor:** an "Include players' private cards" switch, which adds the per-player private pile and the Private area; other areas can show the pile through the usual area editing.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-setups`: setups can include players' private cards (a per-player pile in the Private area), pulled in on apply; saving a table leaves private decks out of the deck slots.
- `private-cards`: the area is named Private; with such a setup applied, pulled-in cards land in the player's own pile from the setup.

## Impact

- shared/src/setups.ts: `SetupZone.private?: true` on one per-seat pile zone, `SetupArea.private?: true` on the area named Private; `recordSetup` skips private decks as slots and turns the private piles into that per-seat zone, keeping the areas that show them.
- shared/src/reducer.ts: `applySetup` marks the private zone group and area on the table (`settings.privateGroup`); `pullPrivate` homes the deck in the actor's copy of that group when set, otherwise makes the pile as today, in an area named "Private".
- server/src/setups.ts: applying pulls in each seated player's private deck (owner's own deck, via the same path as `pullPrivate`) after the setup is applied; players without private cards are skipped.
- server/src/hub.ts (seat join) and the guest flow: after a player (guests included) sits down at a table with `privateGroup`, their private deck is pulled in; a guest's private deck is removed from the table with the guest.
- shared/src/reducer.ts `seatJoin`: a departed player's private cards still in the seat's pile leave the table when a different player takes the seat.
- client/src/pages/Setups.tsx (setup editor): the "Include players' private cards" switch.
- e2e and tests that look for the "Private cards" area by name.
- Tests: recordSetup and apply unit tests; reducer test for pulling into the private group; e2e saving a table with private cards and applying it at a new table.
