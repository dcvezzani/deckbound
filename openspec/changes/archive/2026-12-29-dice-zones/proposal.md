## Why

Many games need dice, and Deckbound has none, so players roll real dice or use another app and the rest of the table has to trust the result. A shared dice zone keeps rolls at the table, where everyone sees them.

## What Changes

- A new zone kind, **Dice**. Its form sets how many d4, d6, d8, d10, d12 and d20 it holds (1 to 20 in total) and, optionally, a **table default**: which of them are picked to start with.
- **Picking**: a player taps dice to choose which ones they roll. With none picked, Roll rolls all. Each player's picks are sticky for each zone. Until a player picks for themselves, the table default applies. **Use table default** goes back to it.
- **Rolling**: the server rolls and everyone sees the same result, who rolled and the total. The log records it. Dice left out of a roll keep their values. A roll can't be undone and follows the turn rule.
- **Roll for…**: holding Roll, or using the player menu, rolls for another seated player from one's own view. It starts with that player's picks, which can be changed for that roll only. The zone and the log name both players.
- Dice zones can be one per player, and are carried by setups and the zone library.

Left out: custom faces (symbols, coins), modifiers (+3) and hidden rolls.

## Capabilities

### New Capabilities
- `dice`: dice zones, picking dice, the table default, rolling, and rolling for another player.

### Modified Capabilities
- `table-setups`: setups carry dice zones.
- `zone-library`: saved zones and groups carry a dice zone's dice and table default.

## Impact

- `shared`: the `dice` zone layout, the dice on a zone, picks on the table state, the `diceRoll` and `dicePick` actions, a `roll` animation, and the zone, setup and saved-zone schemas.
- `server`: projection of dice and picks. No database migration, because table state and saved zones are stored as JSON.
- `client`: a dice zone body, the Roll for sheet, dice fields in the zone forms and the setup editor, and a player menu entry.
- Every place that treats Text and Counters as zones without cards must treat Dice the same way.
