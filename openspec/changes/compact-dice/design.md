## Context

- `DiceZoneBody` (`client/src/deck/DiceZone.tsx`) draws the picker, the last roll and the actions, and holds the pick and hold-to-roll-for state.
- `ZoneBox` (`client/src/deck/DeckTable.tsx`) knows whether a zone is compact: its own setting, or always in a by-player block. It draws the header, whose tap opens `ZoneSheet`. For dice that sheet has only Point out.
- Compact dice are 40 px with names; dice are 52 px otherwise.

## Goals / Non-Goals

**Goals:** a dice zone that takes little room, with every action one or two taps away.

**Non-Goals:** grouping equal results, showing results as text, a new setting beside Compact.

## Decisions

### Small dice, not a summary
Dice in a compact zone are about 34 px with a small gap and no name. Shape, color and glyph still tell them apart, designs and images stay, and tapping still picks.

*Alternatives:* grouping equal results ("4 ×2") stops picking a single die; text ("4 + 2 + Skull") loses the designs.

### Compact is the existing setting
No new setting. Zones already compact, and one-per-player dice in a player's row (always drawn compact), take the new look.

### One Roll button, three places
The picks (with the quick-tap state), the Roll button with its hold, Roll for… and Use table default move into a hook and small components used under the dice, on the header line and in the menu. A pick made in one place must show at once in the others, so the not yet confirmed picks move from component state to a store keyed by zone.

### The header line
Roll sits at the right of the header, where the editing buttons are while editing. The zone's name shortens before the button does. A tap on the button never opens the menu.

### The menu
Roll closes the menu when the dice are on screen, so the roll is seen. Picking keeps it open. The dice there are full size with names.

## Risks / Trade-offs

- [34 px is a small target] → dice have a small gap and padding, so each target is about 40 px; the menu has full-size dice.
- [Text of 4 characters or a detailed image is hard to read at 34 px] → the menu shows it large, and the name is in the last roll and the log.
- [In a narrow player row, the name and Roll compete] → check with 1 to 4 dice at phone width.
