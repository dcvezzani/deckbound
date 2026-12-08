## Context

The pile sheet (`PileSheet` in client/src/deck/DeckTable.tsx) has "Draw 1", sending `draw { zone, count: 1, from: 'top', to: myHand }`; the reducer already clamps `count` to the pile. Hand view is the model for a table default plus a player's own choice: `TableSettings.handView` (host, via the `settings` action, recorded in and applied from setups) and a per-device choice in client/src/deck/handView.ts. Table settings are edited in `SettingsSheet` (client/src/table/Sheets.tsx); the setup editor is client/src/pages/Setups.tsx (edit with python, not prettier).

## Goals / Non-Goals

**Goals:** a tap draws N; hold sets N; N shown on the button; remembered per device, table and player; a table default; setups carry it.

**Non-Goals:** a server-side per-player preference; a count per pile; changing Deal….

## Decisions

- **Settings.** `TableSettings.drawCount?: number` (1 to 20; missing = 1). The `settings` action takes `drawCount: z.number().int().min(1).max(20).optional()` (host only, as other settings); logged like the hand view change.
- **Setups.** `SetupContentSchema.drawCount` (int 1 to 20, optional), carried into the plan; `recordSetup` records it when it is not 1; `applySetup` sets `settings.drawCount = plan.drawCount ?? 1` (deleted when 1). The setup editor gets "Default draw count" (`#sdraw`, a number input) beside the other table-wide fields.
- **Player count.** client/src/lib/drawCount.ts: `getDrawCount(tableId, playerId)` / `setDrawCount(tableId, playerId, n | null)` in localStorage under `deckbound.drawCount.<tableId>.<playerId>` (null removes it), with an in-memory fallback when storage is blocked, and `drawCountFor(view)` = own count ?? `view.settings.drawCount` ?? 1. A small zustand store (or a version counter) re-renders the button after a pick.
- **Button.** "Draw N" with a muted "hold to change" line. Pointer down starts a `HOLD_MS` timer; release before it draws (and closes the sheet); reaching it vibrates and opens the picker and suppresses the click. Moving more than 10 px cancels. `contextmenu` opens the picker (and prevents the browser menu). `aria-label="Draw N (hold to change)"`.
- **Picker.** A small popover inside the sheet (`role="dialog"`, "Cards to draw"): buttons 1 to 5, a − value + stepper (1 to 20) with a Set button, and "Use table default (N)" (shown when the player has their own count). Choosing closes it; the label updates; nothing is drawn.
- **Table settings field.** "Default draw count" (`#sdrawc`, a number input 1 to 20) next to Hand view in `SettingsSheet`, sending `settings { drawCount }` on change.

## Risks / Trade-offs

- A press that turns into a hold must not also draw: the click after the hold is ignored.
- Counts stay on the device; another device starts from the table default.
