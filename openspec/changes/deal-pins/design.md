## Context

`DealSheet` (`client/src/deck/DeckTable.tsx`) holds `count` (1), `to` (every seated player) and `face` ('down') in local state. The card form's pins (`client/src/lib/cardPins.ts`, `PinToggle` in `DeckEditor.tsx`) store pinned values in localStorage per deck.

## Decisions

- **Storage:** `client/src/deck/dealPins.ts` with `loadDealPins(tableId, zoneId): { count?: number; face?: 'down' | 'up' }` and `saveDealPins(tableId, zoneId, pins)`, under `localStorage['deckbound.dealPins']` as one JSON object keyed by `"<tableId>/<zoneId>"` (a present key = pinned). Storage that is unavailable or unreadable gives no pins. A saved count is clamped to 1…the sheet's max.
- **Sheet:** a pin beside the Cards each label and beside the Face heading. Toggling a pin on saves the current value at once; toggling off removes it. Dealing saves the pinned fields' values. The sheet opens with the pinned values, else the defaults.
- **Pin control:** `PinToggle` moves to `client/src/components/PinToggle.tsx` with a `title` prop, so the deal sheet can say "Keep this for the next deal from this pile" while the card form keeps its text.

## Risks / Trade-offs

- Pins for piles that are later removed stay in storage → small; a key is only read for its pile.

## As built

- `client/src/deck/dealPins.ts` (`loadDealPins`, `saveDealPins`; key `deckbound.dealPins`, entries `"<tableId>/<zoneId>"`), tests in `dealPins.test.ts`.
- `PinToggle` moved to `client/src/components/PinToggle.tsx` with an optional `title`; the card form imports it unchanged.
- `DealSheet`: "Pin Cards each" beside the count, "Pin Face" in Face's heading (`.dk-deal-legend` in `deck.css`). Dealing rewrites only the pinned values. e2e: `e2e/deal-pins.spec.ts`.
