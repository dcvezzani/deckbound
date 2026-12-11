## Context

`table.pullPrivate` pulls the player's private deck in (refused with NO_CARDS when empty, DECK_LOADED when already there). The table view says whether the player's private deck is loaded (`decks[].private && ownerId === me`). The Areas row (`navigation "Areas"`) holds the area tabs, then Map and Edit; on a phone with a folded header the tabs move into the Map dialog.

## Goals / Non-Goals

**Goals:** private cards one tap away during play; making the first card without leaving the table.

**Non-Goals:** removing the Decks sheet button; pulling in other players' cards.

## Decisions

- **Visibility.** Shown when `!me.spectator` and no private deck of mine is loaded. It does not need to know whether the player has cards until tapped.
- **Tap.** Sends `table.pullPrivate`. On success, switch to the area marked `private` (it arrives in the patch: wait for it, then select it). On NO_CARDS, open `PrivateCardMaker` over the table; on save, `POST /api/private-deck/cards`, then `table.pullPrivate` again and switch areas. Other errors show as a toast.
- **Look.** A tab-styled button with a leading "+", muted (like the inactive tabs) so it does not look like an area; label "+ Private cards", accessible name "Pull in my private cards".
- **While dragging.** It is not a drop target (it is not an area).
- **Folded header.** In the Map dialog the same entry is listed after the areas.

## Risks / Trade-offs

- An extra item in a row that is already full on a phone → it is short and the row already scrolls; when the header folds it moves into the Map dialog with the tabs.
