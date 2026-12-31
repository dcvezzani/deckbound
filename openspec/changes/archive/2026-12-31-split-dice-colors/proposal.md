## Why

In a dice zone's form, a row's colors apply to all the dice in it. Two d6 can only get different colors by coloring one first and adding the next one afterwards, which nothing in the form says.

## What Changes

- A row with two or more plain dice has a **Different color** button. It moves one die to its own row right below, with the same colors, ready to be changed.
- The die that was moved keeps what it reads, stays picked for the players who had picked it, and stays in the table default.
- Results keep counting the dice together, as in "2d6".
- The setup editor's dice form has the same button.

Designed dice have no colors in this form, so their rows don't get the button.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dice`: splitting a plain die off to give it its own colors.

## Impact

- `shared`: a helper that splits an entry; an optional `diceFrom` on `zoneUpdate` that says which old die each moved die was, used by the reducer for values and picks.
- Client: `client/src/deck/DiceFields.tsx`, and the zone edit form in `client/src/deck/DeckTable.tsx`, which sends `diceFrom`.
- No migration; stored dice keep their form.
