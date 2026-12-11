## Context

`privateFor(playerId)` (server/src/decks.ts) finds the player's private deck or creates it with no cards; it runs on the first visit to My private cards (`GET /api/private-deck`) and the first pull at a table. Guests on a shared phone are player rows too, so they get a private deck the same way. A private card is a CardDef with a `custom` face (`text`, `size`, `ink`, `block: { size, color }`).

## Goals / Non-Goals

**Goals:** a new deck shows what the maker can do; nothing changes for existing decks.

**Non-Goals:** a gallery of example cards; adding the card to existing decks; a tour of the maker.

## Decisions

- **The card.** `STARTER_PRIVATE_CARD: CustomFace = { text: 'Make it\nyours', ink: 'white', block: { size: 'half', color: '#2e6fd1' } }` with the default text size, named by `customName` ("Make it yours"). It uses multi-line text, a block size, a non-default colour and white ink, and fits the card at the default size. Kept in shared so the server and tests agree on it.
- **Only at creation.** `privateFor` adds it in the same `create` call, with a fresh card id; the existing-deck branch is unchanged.
- **Guests.** A guest's private deck is created like anyone's, so it starts with the card; with setup-private-cards, the card is pulled into the guest's pile. It leaves with the guest.

## Risks / Trade-offs

- **"+ Private cards" no longer opens the maker for new players** → the starter card is pulled in, and the player can edit it from full view (Edit card) or clone it; the maker still opens when the deck is empty.
- **Players who don't want it** → it deletes like any card, and once deleted it doesn't come back.
