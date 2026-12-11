## Why

Pick from a card only offers whole decks, so to match a card that's lying in front of you at the table you have to find its deck and scrub through every card in it.

## What Changes

- **On the table:** when the card maker is opened at a table, Pick from a card lists the table's zones first, under "On the table", one entry per zone that holds a card with an image the player can see (their hand, the Table, Discard, other areas, other players' face-up cards). Choosing one scrubs through just those cards, in zone order.
- **Nothing revealed:** only cards whose face the player can already see are offered (face up, in their own hand, shown to them or peeked by them). Face-down cards and other players' hidden hands never appear.
- **A steady list:** the zone's cards are taken when it is chosen, so cards moving on the table don't jump the scrubber; choosing the zone again picks up changes.
- The deck groups (At this table, My decks, Built-in) follow as today.
- The maker also gets the table's zones when opened from "+ Private cards" with no cards yet (today it only gets the decks from full view).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: Pick from a card also offers the cards the player can see in the table's zones.

## Impact

- client/src/components/ColourFromCard.tsx: an optional `table` (the viewer's TableView) in place of `tableDecks`; an "On the table" group built from its zones' known cards with a front image.
- client/src/components/PrivateCards.tsx: PrivateCardMaker passes `table` through; PullPrivateEntry passes the current view.
- client/src/deck/CardInfo.tsx: passes `view`.
- No server change: the viewer's TableView already carries only the faces they may see.
- Tests: a unit test for building the zone entries (hidden cards left out); e2e picking a colour from a card on the Table.
