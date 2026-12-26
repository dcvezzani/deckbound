## Context

`TableEngine` keeps one undo snapshot (`undo.prev`, the whole `TableState` before the actor's last undoable action) and `applyUndo` restores it while keeping the log, `logSeq`, `idSeq`, see-requests, area locks and views from the current state. Any action outside `UNDOABLE` (including seat changes) clears it. The log keeps 500 entries with increasing ids. Table state is held in memory by the server's table hub and persisted as the current state only.

## Decisions

- **History:** `TableEngine.history: { logId: number; state: TableState }[]`, at most 50. After an action that changes the table and wrote at least one log entry, push `{ logId: <id of the last entry it wrote>, state: structuredClone(result) }`. Which actions count: every reducer action except those listed as non-changing (area edit locks, Show/peek requests and views, see-request bookkeeping, chat-like notices) and except membership changes.
- **Limits:** membership changes (seat join/leave/move/clear, `loadDeck`, `unloadDeck`, `applySetup`, `reset`) clear the history and then push their own state, so going back stops at them. The oldest entry drops past 50.
- **Action:** `rewind { to: logId }` (seated players only, allowed in any turn mode). Fails with `NO_HISTORY` if `to` is not in the history. Restores `structuredClone(entry.state)` exactly as `applyUndo` does (keeping log, `logSeq`, `idSeq`, see-requests, area locks, views whose zone exists), logs "<who> went back to '<entry text in public wording>', undoing N actions" with `announce: true`, then pushes the result as a new history entry (later entries stay, so a rewind can be gone back past). It is undoable: the engine's single undo snapshot is the pre-rewind state.
- **View:** `TableView.rewindIds: number[]`, the log ids of every kept state oldest first (empty for spectators); the client offers all but the last (the current state). Hidden text: the sheet lists the entries after the tapped one using each viewer's own log text, which is already filtered per viewer.
- **Client:** in the Log panel, an entry whose id is rewindable is a button ("Go back to here", aria-label naming the entry). Tapping opens a sheet: the entry, "This undoes N actions:", the later entries' texts, Cancel and Go back. Others see the usual announce notice.
- **Persistence (as built):** the server saves actions and replays the ones after its last snapshot on restart. A replayed rewind would lack its history, so the server takes a snapshot right after every rewind; no rewind is ever replayed.
- **What else stays (as built):** besides the log, locks and views, a rewind keeps the current host, settings, mode and turn, seats, spectators, guests and vacated seats.
- **Swipe to close (as built):** the panel's swipe-to-close ignores swipes that start on buttons; tappable log entries are exempt, so the Log panel still swipes closed from its content. A swipe does not open the sheet.
- **Memory:** 50 `TableState` copies per open table. A table's state is typically tens of KB, so a few MB per table at most. Not persisted: a server restart clears history, as it clears Undo.

## Risks / Trade-offs

- A player can undo others' moves without asking; everyone is told and the rewind can be undone or gone back past.
- Going back before a shuffle restores the old order: it is the earlier true state, not new information.
