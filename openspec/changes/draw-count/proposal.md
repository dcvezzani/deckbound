## Why

The pile sheet's Draw button always draws one card. Games that draw several each turn (two in Monopoly Deal) mean tapping it again and again, or going through Deal… → Just me → a number → Deal.

## What Changes

- The pile sheet's Draw button draws a count and always shows it: "Draw 1", "Draw 2", "Draw 7". Tapping draws that many from the top into the player's hand (fewer if the pile runs out) and closes the sheet.
- Holding the button (half a second, with a buzz) opens a picker: 1 to 5, and − N + up to 20, plus "Use table default (N)". Picking sets the count and updates the label; it does not draw. A right-click or the context-menu key also opens it.
- The count a player picks is remembered on the device for that table and that player (a shared phone keeps one per person).
- Table settings gain **Default draw count** (1 to 20, host only), used by players who haven't picked their own; missing (older tables) = 1.
- Setups carry the default draw count: saving a table records it, applying a setup sets it (1 when the setup has none), and the setup editor has the field.
- Unchanged: Deal…, turn rules, the draw action itself.

## Capabilities

### Modified Capabilities
- `table-play`: new requirement for the draw count (button, picker, remembered count, table default)
- `table-setups`: new requirement for setups carrying the default draw count

## Impact

- shared: `TableSettings.drawCount?: number`; `drawCount` on the `settings` action (1 to 20); `SetupContent.drawCount?` and the plan; recordSetup records it and applySetup sets it.
- client: a stored-count helper (client/src/lib/drawCount.ts); the Draw button with the hold picker in the pile sheet; the Table settings field; the setup editor field.
- Tests: reducer (settings, setups record and apply), the helper; e2e on a phone.
