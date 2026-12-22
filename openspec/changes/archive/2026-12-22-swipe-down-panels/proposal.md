## Why

The footer panels (Room, Lobby, Log, Notes, Info) close only with ✕ or by tapping their tab again. On a phone, swiping a bottom panel down is the expected way to dismiss it.

## What Changes

- A grab handle above each footer panel's title.
- Dragging the panel's header down slides the panel with the finger; letting go past about a third of its height, or with a quick downward flick, closes it; otherwise it springs back.
- A downward swipe on the panel's content closes it the same way only when the content is already scrolled to the top; otherwise it scrolls as today.
- Reduced motion: no slide or spring; the threshold still decides.
- Other sheets are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-play`: footer panels close with a downward swipe.

## Impact

- `client/src/deck/DeckTable.tsx` (`Drawer`): pointer handling on the panel, a grab handle.
- A small pure helper (`client/src/deck/swipeClose.ts`) deciding when a drag closes, with unit tests.
- `client/src/deck/deck.css`: the handle and the drag transform.
