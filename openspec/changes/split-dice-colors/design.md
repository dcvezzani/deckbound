## Context

- A zone's dice are entries `{ key, sides, count, color?, glyph?, design? }`. A die's id is its entry's key and its number in the entry (`d6-2`).
- What dice read (`diceValues`), players' picks and the table default are kept by die id. `setDice` in the reducer drops ids the new dice don't have.
- `addDie` joins an entry with the same kind and colors, else adds an entry with a new key. `diceName` counts neighbors of the same name together.

## Goals / Non-Goals

**Goals:** an obvious way to give one of several equal plain dice its own colors, without losing its value or picks.

**Non-Goals:** one row per die, choosing which die is split off, joining rows again (remove one and add to the other), colors for designed dice in this form.

## Decisions

### Split off the last die
Different color lowers the entry's count by one and inserts a new entry with the same colors right after it. The last die goes, so the others keep their ids. Being next to each other keeps "2d6" in results. Two rows with the same colors stay apart until the player changes them; they are not joined on save.

### Say which die moved
The moved die gets a new id, so the client sends `diceFrom` with the save: new id to old id. Before dropping unknown ids, the reducer moves values and picks along that map. An old id that is in use again, because a die was added to the first row, starts without a value or pick. Entries of the map that name unknown dice, or the same old die twice, are ignored.

The table default is part of the dice being saved, so the form moves it itself.

*Alternative:* let the server guess from kinds and counts. Rejected: it can't tell a split from a removal and an addition.

### Where the button is
On the row's color line, after the two colors, named "Different color for one <name>" for screen readers. It shows only for plain dice with a count of 2 or more, and focus moves to the new row's die color.

## Risks / Trade-offs

- [The new row looks the same until its color is changed] → it is right below, named "d6 (2)", and focused.
- [A split in a one-per-player zone] → the map is applied to every copy's values, since the copies share the same dice.
- [Going back or undoing] → unaffected: values and picks are part of the table's state, or handled as they are today.

## As built

- `splitDie`, `diceBefore` and `plainKey` are in `shared/src/dice.ts`. The last roll keeps its text, so it reads the same after a split.
- The add-zone form and the setup editor use the same button without the map, since their dice have no values or picks.
