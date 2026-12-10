## Context

Zones have a `layout` (`'pile' | 'spread' | 'column' | 'free' | 'counters'`). Counter zones show their own body (`Counters`), are not drop targets (no `data-t`), and refuse cards in the reducer. Per-player zones copy a definition per seat (`group`, copy id `group:seatId`); `zoneSetPerPlayer` switches a zone between shared and per player. Notes are one table-wide text changed by `setNotes` (ALWAYS_ALLOWED). Setups record zones with key, name, layout, width and flags; `applySetup` builds them.

## Goals / Non-Goals

**Goals:** short, visible, editable messages on the table, shared or one per player.

**Non-Goals:** rich text or formatting; a history view beyond the log; per-player privacy for text (text zones are public).

## Decisions

- **Model.** `ZoneLayout` gains `'text'`; `Zone.text?: string`. `zoneAdd` with `layout: 'text'` makes an empty text zone (per player allowed); `zoneUpdate` may switch a zone to or from text only when it holds no cards (switching away clears `text`). Moves into a text zone fail like counter zones (`NOT_A_CARD_ZONE`).
- **Action.** `zoneText { zone, text }` (text trimmed, ≤ 500, line breaks kept); allowed for any seated player on any text zone (added to ALWAYS_ALLOWED, so the turn rule never blocks it); refused for spectators and for non-text zones. Logs `"${who} changed ${zoneName}: ${text}"` with text cut to 80 characters (an empty text logs "cleared"). Not an AREA_EDIT action (no area lock needed).
- **Per player.** Each copy has its own `text`. Shared → per player: the actor's copy keeps the text, other copies start empty. Per player → shared: the shared zone takes the actor's copy's text.
- **Projection.** `ZoneView.text` (public).
- **Body.** A `TextZone` body: the text centred, `white-space: pre-wrap`, font size fitted by measuring (largest of 28 → 13 px that fits the zone's height, which defaults to about two card heights; compact: one card height). Empty: muted "Hold to write…" (seated) or nothing (spectators).
- **Editing.** On the text zone: press and hold (`HOLD_MS`) or a tap while empty opens an edit sheet (textarea, 500-character counter, Save, Cancel). Save sends `zoneText`. Text zones never start drags or scrubs.
- **Visible change.** On a patch where a text zone's text changed and the latest log entry is that change by another player, the zone glows (900 ms box-shadow in the editor's seat color) with a name tag, the same style as move-animations' glow; under reduced motion a steady outline for the same time.
- **Setups.** Setup zones accept `layout: 'text'` and `text?: string` (≤ 500); counts (down/up) must be 0 for text zones and they cannot be a deck's home. `recordSetup` records the text (for per-player zones, the host's copy's text); applying sets it on every copy. The setup editor shows a text field when the layout is Text.

## Risks / Trade-offs

- A long-press on a text zone could be confused with holding a card for full view → text zones have no cards, so there is no overlap.
- Text is public and logged → it is meant for table-wide reminders, and the 500-character limit keeps the log readable.
