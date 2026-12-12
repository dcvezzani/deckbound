## Why

At a table without a setup, each player's private cards go into a separate pile named after them ("Dave's cards", "Bill's cards"). An area can show those piles, but it can't show "only my own": every player sees the same piles. Players want the Private area to show everyone's piles, player by player, and another area (such as Main) to show each player only their own. A setup with private cards already works this way, because it uses one per-player pile; tables without a setup should too.

## What Changes

- The first time private cards are pulled in at a table without such a setup, the table gains one per-player pile zone, "Private cards" (a pile for each seat), shown in the "Private" area as every player's copy, by player. Each player's cards arrive in their own copy.
- Like any per-player zone, any area can show it as the copy of the player whose side is shown, every player's copy, or one player's copy (Edit, + Show zones from other areas). So Main can show each player only their own private pile.
- Removing a player's private cards leaves their pile, empty. The pile zone and the Private area stay until someone removes them in Edit.
- Pulling in stays each player's choice at these tables: players who join later are not pulled in automatically (that still happens only with a setup that includes private cards).
- Tables that already have named piles ("Dave's cards") move those cards into the new per-player pile the next time anyone pulls private cards in there; the named piles go.

## Capabilities

### New Capabilities

### Modified Capabilities

- `private-cards`: private cards always use one per-player pile zone, which any area can show per player.

## Impact

- `shared/src/reducer.ts`: `pullPrivate` makes the per-player "Private cards" zone and sets `settings.privateGroup` when missing, converting named piles; `deckDefs` homes new cards in the owner's copy; `unloadDeck` keeps the pile and area.
- `shared/src/table.ts`: `settings.privatePull` marks a setup that pulls private cards in for everyone; `applySetup` sets it.
- `server/src/decks.ts`: late joiners are pulled in only when `privatePull` is set.
- Client: tests and helpers that look for "Dave's cards" piles; no new UI.
