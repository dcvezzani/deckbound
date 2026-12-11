## Context

Decks are rows in `decks` with versions (`deck_versions`) and drafts; a table loads a snapshot (`TableDeck { id, sourceDeckId, versionId, name, defs, homeZoneId }`) through `loadDeck`, and `reloadDeck` replaces it by removing and re-creating every instance. Card faces render from `CardDef` (an image, or `TextFace` from the name and metadata); the lower-right badge shows `copyNo/copyOf`. Gather by deck (`gather` with `deck`) already exists. `unloadDeck` is a host-only (ADMIN) action. Areas and zones are created by reducer actions (`areaAdd`, `addZone`).

## Goals / Non-Goals

**Goals:** a quick personal message deck, brought to any table on demand, edited live, handled like any card.

**Non-Goals:** images on private cards (later); reordering and replacing the whole deck (later); sharing or publishing a private deck; per-card privacy (private cards are ordinary public cards once on a table).

## Decisions

- **Storage.** A migration adds `decks.kind TEXT NOT NULL DEFAULT 'standard'` and a partial unique index on `owner_id` where `kind = 'private'`. The private deck is created on first use (`decks.privateFor(pid)`), named "<player name>'s cards". It reuses versions (each save is a version; old ones are pruned as today) but never has a draft. Ordinary lists, the gallery, visibility, share links, cloning and archiving skip or refuse it.
- **Card model.** `CardDef.custom?: { text?: string (≤ 120); textSize?: 'full' | 'half'; ink?: 'black' | 'white'; block?: { color: '#rrggbb'; size: 'full' | 'half' } }`, count always 1. `name` is the text (or "Colour card") for labels and the log. Validation: text or block required; when both are full height, the text is drawn over the block (text on top), otherwise text above, block below.
- **Rendering.** A `CustomFace` in Card.tsx: a black border with white padding around an inner box; the block fills its half or the whole box; the text is centred in its half (or the whole box), fitted like text zones. The corner badge reads "<owner> <n>/<N>" for cards of a private table deck (`TableDeckView.private` and `ownerName`), where n is the def's place in the deck.
- **Card ops.** REST under the existing decks routes: `GET /api/private-deck`, `POST /api/private-deck/cards` (new), `PUT …/cards/:id` (edit), `POST …/cards/:id/clone`, `DELETE …/cards/:id`. Each writes a new version and returns the deck. Delete answers with the tables where the card is out, and the client confirms first (`?confirm=1`).
- **Live updates.** After each save, the server finds live table sessions with a table deck whose `sourceDeckId` is the private deck and applies a system action `deckDefs { deck, defs, versionId }`: definitions are replaced in place; instances of defs that remain keep their place, face and rotation; new defs get one instance in the deck's home pile; instances of removed defs are removed (like `removeDeckInstances`, but per def). Copy marks are recomputed. Logged once as "Dave updated private cards".
- **Pull in.** Client message `table.pullPrivate { tableId }` (seated players). The server builds the table deck from the player's private deck (`ownerId`, `private: true`) and applies `pullPrivate`: if no area named "Private cards" was made for this purpose (`Area.private`), add it; add a pile "Dave's cards" to it; load the deck with that pile as home. Refused if that player's private deck is already on the table, or it is empty.
- **Remove.** `unloadDeck` stays host-only for ordinary decks; for a private table deck the owner may also use it. When the last private deck leaves, its empty pile goes; the area stays if it has other zones, else it goes too.
- **Owner-only edit.** Full view shows Edit card when the card's table deck is private and its `ownerId` is me; it opens the same maker sheet and saves through the REST route (the live update redraws it).
- **Leaving.** Nothing happens to private cards when their owner leaves; the host's Remove covers clean-up.

## Risks / Trade-offs

- Live edits change a card everyone has seen → the change is logged, and only the owner can make it.
- A busy player editing while many tables have the deck pulled in → each save updates each table once; saves are small (a few cards).
- Deleting a card someone holds in their hand → it disappears from their hand; the confirmation names the tables where it is out.
