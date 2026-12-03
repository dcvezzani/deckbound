# Spec Delta

## MODIFIED Requirements

### Requirement: Looking through a pile
Pressing a pile and sliding sideways SHALL fan the pile out as a row floating over the neighbouring zones, under the finger, the way the drop lens opens, without moving any zone: bottom card at the left and top card at the right, showing each card the player can see face up and the others as backs, with the card under the finger in the loupe. The fan SHALL stay open after the finger lifts, until the player taps outside it, taps its close button, or the pile is emptied.

#### Scenario: Look through the discard pile
- **WHEN** a player presses the Discard pile and slides along it, then lifts the finger
- **THEN** the pile's cards are shown as a row floating over the zones around it, each face-up card visible, it stays open, and no zone has moved

### Requirement: Hold to open a lens
While dragging, holding over a pile, spread, column or hand for about half a second SHALL open a lens under the finger: the zone's cards in a row (a pile bottom to top) that grow near the finger, with a marker showing where the cards will land as the finger slides, and the card under the finger shown large in the loupe as when scrubbing to view. Releasing on the lens SHALL drop the cards at the marker. Crossing empty table SHALL NOT close the lens; reaching another target SHALL.

#### Scenario: Put a card at the bottom of a pile
- **WHEN** a player holds a dragged card over the Discard pile until its lens opens, slides to the far left and releases
- **THEN** the card becomes the bottom card of Discard

#### Scenario: See the card at the drop spot
- **WHEN** a player slides along an open lens
- **THEN** the loupe shows the card under the finger, changing as the finger moves
