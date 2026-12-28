## Context

`Dial<K>` (`client/src/deck/CardDial.tsx`) takes `actions`, `label`, `closes`, `onTap` and `onAct`, renders `children` as the button, and keeps the ring in local state (focus, focused `key`). Focus starts at index 0. Two users:
- `SelectDial` in full view (`CardInfo.tsx`): actions from `dialActions(...)` (Select first when it applies), `onTap` toggles selection, button text Select / Selected ✓ / Actions.
- `InfoActions` (`DeckTable.tsx`): actions decks, settings, markers; `onTap` confirms and leaves; text "Leave table".

## Decisions

- **Current action in `Dial`**: new props `home: K` (the button's own action) and optional `current`/`onCurrent` are not needed; `Dial` keeps `current` in its own state (`useState<K>(home)`), so it resets when the component unmounts (full view or the panel closes). `effective = actions.includes(current) ? current : home` gives the fallback for cards that do not offer it.
- **Following**: when the ring's focused `key` changes (dial or tap), `current` is set to it. Closing the ring changes nothing. Opening the ring focuses `effective`.
- **Button**: label `label(effective)`; a tap runs `onAct(effective)` (which for `home` does what `onTap` did). `onTap` is removed: callers handle their home action in `onAct` ('select' toggles; 'leave' confirms then leaves). `children` gives way to the label, except `SelectDial` keeps its Selected ✓ / Actions text when the effective action is Select (via `label`).
- **Info**: actions `['leave', 'decks', 'settings', 'markers']`, `home: 'leave'`; `closes` includes leave. Full view's `home` is 'select' (or the first action when Select does not apply, the "Actions" case).
- `aria-label`s stay stable for tests? No: the button's accessible name becomes its label, so tests that click "Leave table" or "Select" still work at first; the dial's `title` hint stays.

## Risks / Trade-offs

- A tap on a button that now reads e.g. "Flip" does something new → that is the point; it resets when full view or Info closes.
- The ring's lowest slot moves as Info gains a fourth action → slots are computed from the count already.
