## Context

`Dial<K>` (`client/src/deck/CardDial.tsx`) takes `actions`, `label`, `closes`, `onTap` and `onAct`, renders `children` as the button, and keeps the ring in local state (focus, focused `key`). Focus starts at index 0. Two users:
- `SelectDial` in full view (`CardInfo.tsx`): actions from `dialActions(...)` (Select first when it applies), `onTap` toggles selection, button text Select / Selected ✓ / Actions.
- `InfoActions` (`DeckTable.tsx`): actions decks, settings, markers; `onTap` confirms and leaves; text "Leave table".

## Decisions

- **Current action in `Dial`**: a new prop `home: K` (the button's own action). `Dial` keeps `current` in its own state (`useState<K>(home)`), so it resets when the component unmounts (full view or the panel closes). `effective = actions.includes(current) ? current : home` gives the fallback for cards that do not offer it.
- **Following**: when the ring's focused `key` changes (dial or tap), `current` is set to it. Closing the ring changes nothing. Opening the ring focuses `effective`.
- **Button**: label `label(effective)`; a tap runs `onAct(effective)` (which for `home` does what `onTap` did). `onTap` is removed: callers handle their home action in `onAct` ('select' toggles; 'leave' confirms then leaves). `children` gives way to the label, except `SelectDial` keeps its Selected ✓ / Actions text when the effective action is Select (via `label`).
- **Info**: actions `['leave', 'decks', 'settings', 'markers']`, `home: 'leave'`; `closes` includes leave. Full view's `home` is 'select' (or the first action when Select does not apply, the "Actions" case).
- The button's accessible name is its label, so existing tests that click "Leave table" or "Select" keep working while the button has its home action; the dial's `title` hint stays.

## Risks / Trade-offs

- A tap on a button that now reads e.g. "Flip" does something new → that is the point; it resets when full view or Info closes.
- The ring's lowest slot moves as Info gains a fourth action → slots are computed from the count already.

## As built

- `Dial` (`CardDial.tsx`): new `home` prop; `current` state set by dialling (each focus change) and by tapping an action; the ring opens focused on `effectiveAction(actions, current, home)` (exported, unit-tested in `CardDial.test.ts`). `onTap` stays for the home action (a tap runs `onTap` when the effective action is `home`, otherwise `onAct(effective)`), so callers did not change their tap handling. The button shows `children` for the home action and `label(effective)` otherwise.
- `SelectDial`: `home` is Select, or the first action when Select does not apply.
- `InfoActions`: actions `leave, decks, settings, markers`, `home="leave"`; `run('leave')` asks "Leave this table?" like the tap.
- If full view shows a card with no actions at all, the dial is not drawn and its current action is forgotten (Select again on the next card).
- e2e: "dial-button-follows" in `e2e/deckbound-table.spec.ts` (phone).
