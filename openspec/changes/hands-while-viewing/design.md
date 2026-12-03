# Design

## Context

Hand transfers are logged by `logMove` in `shared/src/reducer.ts` ("took … from Sam's hand", "passed … to Sam") with per-player `privateText`. The client shows prominent notices only for `system`/`turn` log entries and, after `take-cards-without-asking`, for entries whose text matches "from your …". The other player's hand row (`OtherHand`) has `data-z` but no `data-t`, so it is not a drop target.

## Goals / Non-Goals

**Goals:** announcements for every participant without parsing log text; the hand row as a drop target with lens.

**Non-Goals:** notifications outside the table screen (push, sound).

## Decisions

- **An explicit announce flag on log entries.** `LogEntry` gains `announce?: true`, set by `logMove` (and the draw-from-hand path) when cards enter or leave a hand owned by someone other than the actor. It is projected with each entry (`LogView.announce`). The client shows a prominent notice for every new entry with the flag, using the viewer's text (which already hides cards they cannot see). The "from your …" text match added by `take-cards-without-asking` is removed. Alternative: keep matching text; rejected as brittle and wording-dependent.
- **Hand row as a target.** `OtherHand` gets `data-t="zone:<hand id>"`; the existing drop code handles hands (end of hand without a lens, lens on hold). Moves out of one's own docked hand into it are "passes" and already logged.

## Risks / Trade-offs

- [Notice noise in games with frequent passing] → notices are short-lived and stack at most three; the log keeps the history.
