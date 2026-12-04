## MODIFIED Requirements

### Requirement: Hold to open a lens
While dragging, holding for about half a second over a pile, spread, column or hand that holds cards besides the carried ones SHALL open a lens under the finger: those cards in a row (a pile bottom to top) that grow near the finger, with a marker where the cards will land. Only while the finger is on the row SHALL the card under it show large in the loupe. Releasing on the lens SHALL drop the cards at the marker. Crossing empty table SHALL NOT close the lens; reaching another target SHALL.

#### Scenario: Put a card at the bottom of a pile
- **WHEN** a player holds a dragged card over the Discard pile until its lens opens, slides to the far left and releases
- **THEN** the card becomes the bottom card of Discard

#### Scenario: See the card at the drop spot
- **WHEN** a player slides along an open lens
- **THEN** the loupe shows the card under the finger, changing as the finger moves

#### Scenario: Leaving the lens clears the view
- **WHEN** a player carrying cards slides off an open lens onto empty table, and then on to another zone
- **THEN** the loupe hides as the finger leaves the lens row, stays hidden after the lens closes, and the zones it covered are visible

#### Scenario: No lens over an empty zone
- **WHEN** a player holds a dragged card over an empty spread for a second and releases
- **THEN** no lens opens, the spread stays highlighted while the finger is over it, and the card becomes its only card
