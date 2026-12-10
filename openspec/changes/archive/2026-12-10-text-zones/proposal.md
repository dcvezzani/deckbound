## Why

Games often have a condition that changes from time to time ("Dark Arts active: no healing this round", "Sam is stunned until next turn") that every player should keep in mind. The table's Notes text is hidden in a panel, and nothing on the board can show a message. A zone that shows text, placed among the other zones and optionally one per player, keeps such reminders in view.

## What Changes

- **Text zones:** a new zone layout, Text, beside Counters: it holds no cards (not a drop target) and shows its text large and centred, shrinking to fit. Works with One per player (each copy its own text), widths, New row and Compact, and in any area.
- **Editing:** any seated player may edit any text zone, including another player's copy: press and hold the zone (or tap it while empty, "Hold to write…") to open a sheet with a text box; up to 500 characters of plain text, line breaks kept. Allowed whatever the turn rule, like counters and notes.
- **Changes are visible:** an edit makes the zone's border glow in the editor's color with their name for everyone else, and the log records "Sam changed Conditions: <text>".
- **Setups** record and apply text zones and their starting text, per player included.
- Spectators read but cannot edit.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-areas`: text zones (a zone kind like counter zones), editing and visible changes.
- `table-setups`: setups carry text zones and their text.

## Impact

- shared/src/table.ts: `ZoneLayout` gains `'text'`; `Zone.text?: string`; action `zoneText { zone, text }` (≤ 500); `zoneAdd`/`zoneUpdate` accept the layout; a text zone refuses cards like counters.
- shared/src/reducer.ts: `zoneText` (seated, any turn rule), log entry with the text (truncated in the log line), per-player copies keep their own text; switching per-player keeps the text on each copy.
- server/src/projection.ts: `ZoneView.text`.
- shared/src/setups.ts: `layout: 'text'` and `text` on setup zones; record, expand, apply; the setup editor offers Text and a text field.
- client: the Text body (auto-fit), the hold/tap editor sheet, the change glow and name (client/src/deck), the layout in + Add zone and the zone settings.
