## Context

Log entries are `{id, at, actor, text, privateText?, kind, cardAction?, announce?}`. The move logger in shared/src/reducer.ts chooses the verb `played` when the cards come from the actor's own hand and go to a non-hand zone. Turn changes already log with kind `turn` (endTurn, setActive from the chip-hold PlayerMenu, skip, reverse, mode switch, a departing active player). The Log panel renders each entry as `<li className={kind}>time text</li>`, newest first.

## Goals / Non-Goals

**Goals:** make plays and turn boundaries easy to scan in the Log panel.

**Non-Goals:** changing how turns are handed over (chip hold stays); turn markers in real-time mode; restyling room chat.

## Decisions

- **Structured count, not text parsing.** Add `LogEntry.played?: number` (number of cards moved), set only for `played` entries. The count is already public (the text says "2 cards" when the faces are hidden), so it reveals nothing. Older entries without it render as before.
- **Counts computed in the client.** Walk the log oldest to newest, keep a per-actor total that resets at every `turn` entry, and attach it to each played entry; then reverse for display. No new server state.
- **Rendering.** Played entry: a pill `PLAYED` (accent background, bold, uppercase) plus `×n` when n > 1, the entry text, and a muted "k this turn" when a turn divider precedes the entry (on a real-time table, or before the first divider, only the pill and ×n show). Turn entry: `li.turn` becomes a divider row: rules on both sides of the centred text, with the time on the right.
- **Accessibility.** The pill text is real text ("Played", "×2"), so screen readers read "Played ×2 Sam played …".

## Risks / Trade-offs

- The text still contains "played"; the tag repeats it. Acceptable: the tag is for scanning, the text stays complete for room chat and older clients.
