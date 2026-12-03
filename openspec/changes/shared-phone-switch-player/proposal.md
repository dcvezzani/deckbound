# Proposal

## Why

The new table screen dropped the shared phone's "Who's playing" switcher, so in real-time mode the person holding a shared phone cannot hand it to another guest or get back to their own view. And people on a shared phone who are not holding it show "away" on their chip, which reads as if they left.

## What Changes

- A Switch player button in the table header, shown only on a phone that has guests at this table, opens the "Who's playing?" chooser. Choosing a person shows the "Pass the phone to …" cover, and that person's view appears when they tap. It works in both modes; turns are unchanged (in real-time mode there is no current player).
- Player chips show "shared phone" instead of "away" for a guest, or a phone's host, who is not the person currently holding the phone. Players on their own device who are disconnected still show "away".

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `shared-phone`: "Switching in real-time mode" names the Switch player button and allows it in either mode.
- `player-views`: "Player chips" shows "shared phone" rather than "away" for people on a shared phone.

## Impact

- `client/src/deck/DeckTable.tsx`: header button (when `phonePeople(tableId)` has more than one person) opening the existing pick cover; chip status from the seat's `guest`, `phoneHost` and `disconnected` flags.
- No server change: the server already sends `guest` and `phoneHost` per seat, and the covers and identity switching already exist (`client/src/table/SharedPhone.tsx`).
- Tests: e2e scenario with a host and a guest on one phone in real-time mode: switch to the guest and back; another player sees "shared phone" on the chip of whoever is not holding the phone.
