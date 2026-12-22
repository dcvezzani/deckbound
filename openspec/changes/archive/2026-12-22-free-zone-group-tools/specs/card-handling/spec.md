## MODIFIED Requirements

### Requirement: Free zone landing spot and preview
Over a free zone, carried cards SHALL land where the carried card is drawn, moved only as far as needed to sit inside the zone's width and below its top (the zone grows downwards to fit). Cards carried together out of one free zone SHALL keep their arrangement; others SHALL cascade from the lead card. While carrying over a free zone, a dashed outline SHALL show each card's landing spot.

#### Scenario: Near the edge
- **WHEN** a player carries a card over a free zone with the carried card hanging past its right edge
- **THEN** the outline sits against the right edge inside the zone, and the card lands there

#### Scenario: Several cards
- **WHEN** a player carries three cards from different zones over a free zone
- **THEN** three outlines show the cascade, and the cards land on them

#### Scenario: A block keeps its shape
- **WHEN** Dave selects a row of three cards in Pyramid and drags them lower in Pyramid
- **THEN** the outlines show the same row, and the cards land as that row

#### Scenario: Below the bottom
- **WHEN** a player carries a card past the bottom of a free zone
- **THEN** the outline sits below the old bottom, and the zone grows to hold the card

### Requirement: Align tools
With one or more selected cards all in one free zone, the selection bar SHALL offer Align, opening a panel with Align to (Each other or Zone) and Top, Middle, Bottom, Left, Center, Right, Space across and Space down. With Each other (two or more cards), Top, Bottom, Left and Right SHALL move cards to the outermost card, Middle and Center to the midpoint of their spread; the Space tools keep the end cards and even the gaps. Each use SHALL be one action and log entry.

#### Scenario: Align top
- **WHEN** Dave selects three cards in Pyramid at different heights and chooses Align, then Top
- **THEN** all three share the highest card's top, keep their left positions, and the log says Dave aligned 3 cards in Pyramid

#### Scenario: Space across
- **WHEN** Dave selects four cards spread unevenly side to side and chooses Space across
- **THEN** the leftmost and rightmost stay put and the middle two move so the four are evenly spaced

#### Scenario: Not offered across zones
- **WHEN** the selection holds cards from a free zone and a spread
- **THEN** the selection bar offers no Align

## ADDED Requirements

### Requirement: Aligning a selection to the zone
With Align to set to Zone, Top, Middle, Bottom, Left, Center and Right SHALL move the selected cards as one block, keeping their places relative to each other, to that edge or the middle of the zone. Space across and Space down SHALL be unavailable with Zone.

#### Scenario: Centre a row
- **WHEN** Dave selects a row of three cards near Pyramid's left edge, sets Align to Zone and chooses Center
- **THEN** the row sits in the middle of Pyramid side to side, its cards the same distance apart as before

### Requirement: Moving a selection step by step
The Align panel SHALL offer up, down, left and right arrows that move the selected cards together by 1px, or by one grid step when the zone snaps to the grid, kept inside the zone's width and below its top. Holding an arrow SHALL repeat. Back-to-back moves by the same player in the same zone SHALL share one log entry and one Undo.

#### Scenario: Nudge right
- **WHEN** Dave selects two cards in Pyramid and taps the right arrow three times
- **THEN** both cards are 3px further right, the log shows one entry, and Undo puts them back where they started

#### Scenario: Grid steps
- **WHEN** Pyramid snaps to cards and grid and Dave taps the down arrow
- **THEN** the selected cards move down by half a card's height

### Requirement: Layering selected cards
The Align panel SHALL offer Bring to front, Level with top, Level with bottom and Send to back. Each SHALL make the selected cards one layer, with no other card between them in the stacking order and their order among themselves kept: over every other card in the zone, at the highest selected card's level, at the lowest selected card's level, or under every other card. Each use SHALL be one action with one log entry.

#### Scenario: Bring to front
- **WHEN** a card in Pyramid lies partly under another and Dave selects it and chooses Bring to front
- **THEN** it is drawn on top of the other card for every player

#### Scenario: Level with top
- **WHEN** Pyramid's cards stack X, A, Y, B, Z, C, W from bottom to top and Dave selects A, B and C and chooses Level with top
- **THEN** they stack X, Y, Z, A, B, C, W

#### Scenario: Level with bottom
- **WHEN** the same cards stack X, A, Y, B, Z, C, W and Dave chooses Level with bottom
- **THEN** they stack X, A, B, C, Y, Z, W

### Requirement: No lift in free zones
Selected cards in a free zone SHALL be drawn where they lie, marked by the selection outline, without the lift selected cards get in other layouts.

#### Scenario: Placing exactly
- **WHEN** Dave selects a card in Pyramid
- **THEN** it keeps its place on screen and shows the gold outline
