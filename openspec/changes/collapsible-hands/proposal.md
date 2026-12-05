## Why

The hand dock always takes about 145 px at the bottom of a phone, even in games like Solitaire where the hand is nearly always empty. Players need a way to fold it away while keeping it present.

## What Changes

- A hand view with three values: **Open** (as today), **Collapsed** (a thin bar of about 32 px with the name, count and watchers) and **Collapse when empty** (open while it holds cards, a bar when empty).
- A **table default** for the hand view in the table settings, changed by the host, recorded when the table is saved as a setup and set when a setup is applied.
- Each player can override it for their own hand: a chevron on the hand bar for a quick open or collapse, and a "My hand" choice (Table default, Open, Collapsed, Collapse when empty) remembered on that device for that table. Nothing about a player's choice is shared.
- A collapsed hand stays a drop target. Carrying a card over the bar opens the hand row, so the drop lens works, and it folds back after the drop or when the card moves off.
- The same for the top of the table: a button on the top line folds away the player chips and the area tabs (the top line, turn bar and banners stay), remembered per table on that device.
- When cards arrive in a collapsed hand from a deal, a transfer or another player, the hand opens for about 2.5 seconds, then folds back; a press inside keeps it open until a press outside.

## Capabilities

### Modified Capabilities
- `table-play`: new requirements for collapsing the hand dock (the three views, the player's choice, arrivals and drops) and for folding away the player chips and area tabs
- `table-setups`: new requirement that setups carry the table's hand default

## Impact

- shared: a `handView` table default (`open` | `collapsed` | `auto`) in the table settings and the host `settings` action; setups record and apply it; the view.
- client: the hand dock's collapsed bar and chevron; the "My hand" choice and the table default in the Settings sheet; per-table preference storage; hover-to-open while carrying; brief open on arrival.
- Tests: reducer and setups round trip; e2e on a phone.
