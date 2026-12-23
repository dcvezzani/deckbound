## Context

The Edit sheet sends `zoneUpdate` with every field, including `layout`, on each save. In the reducer, `if (action.layout) { ...; z.layout = action.layout; z.pos = {} }` runs whenever a layout is present, so a free zone loses every spot even when its kind is unchanged.

## Decisions

- Reset only on a real change: `if (action.layout && action.layout !== z.layout)` guards the text drop and the `pos` reset. The emptiness checks for counters and text stay as they are.
- No client change: sending the unchanged kind is harmless once the reducer compares.

## Risks / Trade-offs

- None known; a zone that really changes kind behaves as before.
