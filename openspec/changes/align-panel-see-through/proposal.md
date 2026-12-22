## Why

The Align panel grew with free-zone-group-tools and now covers most of a phone's board, including the cards it moves, so players can't see the result of Align, Move or layering. Its buttons also render with the app's light default style (cream background, near-white text) and its Align to choice shows as oversized radio buttons, because only buttons inside the selection bar get the table's dark style.

## What Changes

- The Align panel is slightly see-through at rest (about 80% opaque), so the cards under it can be made out.
- Pressing or holding any of its buttons fades the rest of the panel to about 15% (the pressed button stays solid) until about a second after the press ends; holding an arrow keeps it faded throughout. The snap switches don't fade it. With reduced motion the fade is instant.
- The panel's buttons use the selection bar's dark style, and Align to becomes a two-part toggle (Each other | Zone) styled like full view's Card / Details, instead of radio buttons.
- The layout is unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: the Align panel lets the cards under it show through.

## Impact

- `client/src/deck/DeckTable.tsx` (`AlignPanel`): fade state on press, the Align to toggle.
- `client/src/deck/deck.css`: panel translucency, fade, button and toggle styles scoped to `.dk-align`.
- A new e2e test.
