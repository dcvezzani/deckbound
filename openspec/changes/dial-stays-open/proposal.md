## Why

Full view's ring closes as soon as an action is done, so rotating a card twice means opening the ring twice. And once the finger is lifted, the ring can only be tapped: sliding round it no longer moves the focus, so the dial can't be used again without closing and reopening it.

## What Changes

- **The ring stays open after acting:** Flip, Rotate, Point, Show/Hide and Peek leave the ring open with the same action focused, so it can be done again; full view shows the card's new state behind it. Select, Edit card and Clone card still close the ring, since they move on to something else (the selection, the card maker).
- **Dial again after lifting:** pressing inside the ring and sliding moves the focus again, by the finger's direction from the ring's centre, with the same sizes and vibration as when it opened. Lifting keeps the focus; tapping the centre or an action does it. A press that doesn't slide is still a tap.
- **Closing:** tapping outside the ring, Escape, or closing full view closes it, as today.
- **Focus follows the action:** when the card's actions change while the ring is open (a flip makes Peek apply or not), the focus stays on the same action if it is still offered.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-info`: acting from the ring keeps it open (except Select, Edit card, Clone card); the ring can be dialled again after the finger is lifted.

## Impact

- client/src/deck/CardDial.tsx: `act` closes only for select/edit/clone; the dial layer starts a press inside the ring's disc, dials once the finger moves past a small threshold (and swallows the click that would follow), and taps through otherwise; the focus is kept by action key across changes to `actions`.
- client/src/deck/dial.ts: a pure helper for "inside the ring's disc" and which actions close the ring; unit tests.
- Tests: e2e (phone) Rotate twice from the ring with it open throughout; lift, slide again to another action, tap the centre; tap outside closes. Existing ring tests expecting it to close after an action are updated.
