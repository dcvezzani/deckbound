## MODIFIED Requirements

### Requirement: Starting a drag
Pulling a card up out of a spread or hand (including out of a scrub), or moving a card in a pile, column or free zone, SHALL start a drag. When the card is part of the selection, the whole selection SHALL be dragged in zone order; otherwise only that card, or a pile's top card. A drawn copy of the top dragged card SHALL follow the finger with a count when several are carried, with the last carried card peeking up behind it, and the carried cards SHALL fade in their zone.

#### Scenario: Drag a selection
- **WHEN** a player has three cards selected and pulls one of them up
- **THEN** all three are carried and the drag shows 3

#### Scenario: Both ends of a carried run show
- **WHEN** a player pulls the Q out of a column holding K, Q, J and 10 (10 on top)
- **THEN** the drawn copy shows the 10 in front with the Q peeking up behind it, and a count of 3
