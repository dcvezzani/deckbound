## Context

ColourFromCard takes `tableDecks` (TableDeckView[]) and lists them as "At this table", then loads the player's and built-in decks. It scrubs through `CardDef`s with a `frontImageId`. The viewer's TableView holds zones whose CardViews carry `deck` and `def` only when `known` (the viewer can see the face); the server already strips the rest.

## Goals / Non-Goals

**Goals:** sample the cards in front of you without hunting through decks; reveal nothing.

**Non-Goals:** sampling private cards' generated faces (they have no image); showing cards rotated as they lie (the picker shows them upright); live-updating the scrubber while open.

## Decisions

- **Pass the view.** ColourFromCard takes `table?: TableView` instead of `tableDecks`; decks come from `table.decks`. PrivateCardMaker passes it through; CardInfo passes `view`, PullPrivateEntry takes the view (`table`) from DeckTable in place of `tableId`. On the Decks page there's no table, so nothing changes there. The table store's view is not read directly, since on Decks it could be a table the player has left.
- **Zone entries.** A pure `zoneSources(view)` returns, for each zone in board order, `{ id: 'z:'+zone.id, name, group: 'On the table', defs }` where defs are the defs (looked up by `deck`/`def` in `view.decks`) of its `known` cards with a `frontImageId`, in zone order, duplicates kept. Zones with none are left out. Per-player zones are named with the seat's name ("Hand · Dave", "Hand · you" for the viewer's own) so equal zone names are told apart.
- **Snapshot on choose.** The defs are computed when the entry is chosen, so the scrubber holds still while cards move; re-choosing refreshes. The option list itself is built when the picker opens.
- **Only `known`.** That is exactly what the viewer may see: face up, own hand, shown to them, or peeked. Nothing else carries a def, so nothing hidden can leak even by mistake.

## Risks / Trade-offs

- **Long lists at busy tables** → only zones with sampleable cards are listed, and they come in board order.
- **A card leaves its zone while picking** → its image stays in the snapshot; sampling it is harmless.
