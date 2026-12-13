## Why

The setup editor doesn't say which deck a zone deals from unless the setup has two or more deck slots, and hands always deal from the first slot because the editor has no deck picker for them, although setups can store one. Building a two-deck setup (say, a main deck and a character deck) means guessing, and hands can't come from the second deck at all.

## What Changes

- Each zone that deals cards (face down or face up above 0) shows its deck: "From: <deck>". With two or more slots, it's a dropdown; with one, a plain label. Zones that deal nothing show nothing.
- "Each player's hand" gets a deck dropdown when the setup has two or more slots and hands are dealt, starting on the first slot.
- Removing a deck slot moves zones and hands that used it back to the first slot.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-setups`: the editor shows each deal's deck and lets hands pick theirs.

## Impact

- `client/src/pages/Setups.tsx`: zone deck label or dropdown shown by deal; hand deck dropdown; slot removal clears references.
- No schema, reducer or server change: `SetupZone.slot` and `hands.slot` exist and `expandSetup` already uses them.
