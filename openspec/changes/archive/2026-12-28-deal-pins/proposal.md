## Why

The Deal sheet always opens at 1 card, everyone, face down. A player who deals the same way every time (5 each to start, or always face up) sets it again on every deal.

## What Changes

- The Deal sheet gets a pin on **Cards each** and on **Face**, each on its own, like the card form's pins.
- A pinned field opens at the value last dealt with from that pile; dealing updates it. An unpinned field opens at its default (1, face down).
- **To** has no pin: it always opens with every seated player chosen (Everyone and Just me as now).
- Pins are kept on the player's device, per pile on each table.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: the Deal sheet remembers pinned Cards each and Face.

## Impact

- `client/src/deck/DeckTable.tsx` (`DealSheet`), a small storage helper `client/src/deck/dealPins.ts` with unit tests.
- The pin control (`PinToggle`, now in `client/src/pages/DeckEditor.tsx`) moves to a shared component so both forms use it.
- e2e: Deal pins on a pile.
