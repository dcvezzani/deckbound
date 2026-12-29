## Context

- Zone kinds are `ZoneLayout` in `shared/src/table.ts`. `counters` and `text` hold no cards. That is checked separately in many places: `reducer.ts`, `setups.ts`, `DeckTable.tsx`, `gestures.ts`, `lib/zoneDef.ts`, `table/Sheets.tsx` and `pages/Setups.tsx`.
- `text` is the closest model: per-player copies with their own content, a zone body of its own (`TextZone.tsx`), and support in setups and the zone library.
- The reducer draws random numbers from `ctx.rng`. The server backs it with `crypto.randomInt` and records the draws, so a replay gives the same results.
- `TableEngine` clears the undo window on every action that is not in `UNDOABLE`. Undo and rewind restore a whole earlier state, then copy chosen fields back from the current one.

## Goals / Non-Goals

**Goals:** shared dice everyone can trust, sticky picks for each player, a table default, and rolling for someone who is away.

**Non-Goals:** custom faces, modifiers, hidden rolls, and picks that carry over between tables.

## Decisions

- **Dice on a zone**: `dice?: { counts: Partial<Record<Die, number>>; preset?: string[] }`, where `Die` is `'d4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20'`. A die's id is its kind and number, such as `d6-2`, so ids need no storage and are the same on every per-player copy. Lowering a count drops the highest numbers. The alternative, a list of dice with generated ids, would need id mapping between copies, setups and saved zones.
- **Values and last roll**: `diceValues?: Record<string, number>` and `lastRoll?: { by, as?, dice, seq }` sit on each zone or copy, apart from the definition, so setups and saved zones can copy `dice` alone. `by` and `as` keep names as well as ids, so the line stays readable after someone leaves.
- **Picks**: `dicePicks?: Record<string, Record<playerId, string[]>>` on the table state, keyed by the zone's `group`, or its id when shared. No entry means the player has not chosen. An empty list means they chose to roll all. `effectivePicks(zone, picks, playerId)` in shared is the one place that resolves own picks, then the preset, then none, and both the reducer and the client use it. Keying by player id keeps picks when a player leaves and returns.
- **Actions**:
  - `dicePick { zone, dice: string[] | null }`: the player's whole selection, and `null` for Use table default. Sending the whole list keeps quick taps from racing. It is in `ALWAYS_ALLOWED`, is not logged, and returns from `dispatch` without touching the undo window, as `requestExpire` does.
  - `diceRoll { zone, as?: seatId, dice?: string[] }`: without `dice` the server uses the effective picks of the player it is for, and an empty result means all dice. Unknown dice are refused. Not in `UNDOABLE`.
- **Which copy**: on a per-player zone, the reducer moves the roll to the copy of the seat it is for. A plain roll on another player's copy is refused by the reducer, and the client opens the sheet instead.
- **Strict rule**: `authorize` compares the active seat with the seat the roll is for, not with the roller's.
- **Undo and rewind**: both restore paths copy `dicePicks` from the current state, pruned to dice that still exist. Dice values are restored by a rewind. `dicePick` goes in `NO_HISTORY`. A roll writes a log entry, so it is a point that can be gone back to. Going back could be used to try a roll again, but it is already announced to everyone, so it is not hidden.
- **Picks in the view**: the server sends each seated player's picks to everyone at the table, because the Roll for sheet needs them. The zone marks only the viewer's own. Picks are not secret in the way a hand is.
- **Cardless zones**: a shared helper, `holdsCards(layout)`, replaces the scattered `counters`/`text` checks, so `dice` is covered everywhere and a later kind needs one change.
- **Changing a zone's kind**: turning an empty zone into Dice from its Edit sheet starts it with 2 d6. The bulk Edit zones sheet does the same. Leaving the Dice kind drops the dice, values, last roll and picks.
- **Client**:
  - `client/src/deck/DiceZone.tsx`: the dice, the Roll button and the last roll. A die is a button with `aria-pressed` and a label such as "d6, 4, picked". Dice wrap, and stay at least 40 px on a phone.
  - Hold on Roll uses `HOLD_MS` and swallows the click that follows, as `ModePill` does. The button also has a small ▾ beside it that opens the same list, for keyboards and because a hold is easy to miss.
  - `RollForSheet`: a list of players, then the dice. Opened from Roll, from another player's copy, and from `PlayerMenu`.
  - `DiceFields`: a stepper for each kind and the preset, shared by Add zone, Edit zone and the setup editor.
  - The tumble is driven by a `roll` animation from the server and is skipped under `prefers-reduced-motion`. The final values are in the state at once, so a missed animation never shows a wrong value.

## Risks / Trade-offs

- A missed `counters`/`text` check could let cards into a dice zone → `holdsCards` replaces them all, and the reducer refuses such moves whatever the client does.
- An open tab running the old client does not know the `dice` kind → the existing "A new version is available" prompt covers it. Until it reloads, that tab may draw the zone wrongly.
- Rolling for others could be abused → every such roll names both players in the zone and the log.
- 20 dice on a phone take several rows → the zone grows with its dice, and compact uses smaller dice.

## Migration Plan

All new state is optional, so stored tables, setups and saved zones load unchanged. Rolling back the app after dice zones exist would leave tables with a kind the old version does not know, so a rollback would need those zones removed first.

## As built

- The dice live in `shared/src/dice.ts` (kinds, ids such as `d6-2`, limits, `effectivePicks`, `diceToRoll`, roll text). `holdsCards(layout)` sits beside `LAYOUTS` in `shared/src/table.ts` and replaces the `counters`/`text` checks.
- `lastRoll` keeps the names of who rolled and, for a roll for someone else, `forName`; it does not store the other seat's id, since only the name is shown.
- A roll sent with dice that are no longer in the zone is refused ("The dice have changed; try again") instead of rolling fewer dice. Unknown dice in a pick are dropped.
- Undoing or going back past the removal of a dice zone brings its picks back with it; for zones still on the table the current picks always win.
- Making the deck's home zone a dice zone, or loading a deck into one, is refused.
- Taps on dice show at once and are sent as whole selections, so quick taps do not lose each other.
- The Roll for sheet lists players who are away as "(away)".
