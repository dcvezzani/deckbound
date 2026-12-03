# Proposal

## Why

A pile can only Draw 1 into one's own hand or Deal the same number to every seated player. Players cannot draw several cards, deal to one player, or deal to some players and not others. One Deal sheet with a count and a choice of recipients covers all of these, and keeps the pile's actions short.

## What Changes

- The pile's Deal sheet chooses how many cards each recipient gets, which players receive them (any combination, including oneself, with Everyone and Just me shortcuts), and whether they arrive face down or face up.
- Drawing several cards is dealing to Just me; dealing to one player is ticking only that player. Draw 1 stays as a one-tap shortcut.
- If the pile runs out, dealing stops and the dealer is told how many cards were dealt.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-play`: "Pile actions" names Deal as the sheet; a new requirement describes dealing to chosen players.

## Impact

- `client/src/deck/DeckTable.tsx`: the Deal sheet replaces the inline "Deal to each player" form.
- No server change: the `deal` action already takes any set of seats, a count and a face, deals round-robin in seat order and reports a shortfall.
- Ordering: this change modifies "Pile actions" as left by `card-info` (Top card info), so `card-info` should be archived first.
- Tests: e2e scenarios for drawing three cards, dealing to one player, and dealing to two of three players.
