## Context

log-turn-markers added `played?: number` to log entries, set by the move logger (`logMove` in shared/src/reducer.ts) when the verb is `played` (from the actor's own hand to a non-hand zone), and the Log panel renders a solid red `.played-tag` pill and the per-turn count. Other branches of `logMove` write "took …", "passed …", "rearranged their hand", "moved … taking from …" (multi-zone) and the plain "moved … from X to Y". A caller can pass a custom `verb` (e.g. gather), which yields neither played nor moved.

## Goals / Non-Goals

**Goals:** every card-move line is tagged, so red PLAYED clearly means "from the hand".

**Non-Goals:** tags for took/passed/draw/rotate; changing log text; room chat.

## Decisions

- **`moved?: number`** on `LogEntry` and `LogView`, set in `logMove` to the card count for the plain branch when the verb is `moved` and for the multi-zone branch. Not set for custom verbs, took, passed or rearranged. Projection copies it like `played`.
- **Rendering.** `.moved-tag`: same pill shape as `.played-tag`, transparent background, 1px `var(--ink-2)` border, `var(--ink-2)` text; label "Moved" plus "×n" when n > 1. `turnPlayCounts` is unchanged (reads only `played`).
- **Old entries** have neither field and render as before.

## Risks / Trade-offs

- Gathers with a custom verb stay untagged; acceptable, they are bulk tidy-ups rather than moves a player reads for.
