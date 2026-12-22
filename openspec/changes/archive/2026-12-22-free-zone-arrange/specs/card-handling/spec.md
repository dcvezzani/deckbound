## MODIFIED Requirements

### Requirement: Dropping without a lens
Releasing dragged cards over a zone without opening its lens SHALL drop them on top of a pile, at the end of a spread, column or hand, or, in a free zone, at the landing spot its drop preview shows. Releasing over a player chip SHALL give the cards to that player (see player-views). The target under the finger SHALL be highlighted, and opening a target SHALL give a light vibration where supported.

#### Scenario: Quick drop on a pile
- **WHEN** a player drags a card over the Discard pile and releases at once
- **THEN** the card is the new top card of Discard

#### Scenario: A free zone takes the card where it is drawn
- **WHEN** a player carries a card over a free zone and releases
- **THEN** the card lands where its dashed outline was shown

## ADDED Requirements

### Requirement: Free zone landing spot and preview
Over a free zone, carried cards SHALL land where the carried card is drawn, moved only as far as needed to sit fully inside the zone, with several cards cascading from there. While carrying over a free zone, a dashed outline SHALL show each card's landing spot.

#### Scenario: Near the edge
- **WHEN** a player carries a card over a free zone with the carried card hanging past its right edge
- **THEN** the outline sits against the right edge inside the zone, and the card lands there

#### Scenario: Several cards
- **WHEN** a player carries three cards over a free zone
- **THEN** three outlines show the cascade, and the cards land on them

### Requirement: Snapping in free zones
With snapping to cards on, a landing spot within about 8px of lining up with another card in the zone (edges or centers in line, or edges touching) SHALL snap to it, and a guide line SHALL show the line it snapped to. With snapping to the grid on, landing spots SHALL snap to a grid of half a card's width and height, shown as faint dots while carrying over the zone; snapping to a card SHALL win when both apply.

#### Scenario: Lining up with a card
- **WHEN** snapping to cards is on and a player carries a card so its top is 5px below another card's top
- **THEN** the outline jumps level with that card, a guide line shows, and the card lands level

#### Scenario: Grid
- **WHEN** a zone snaps to cards and grid and a player carries a card where no card is near
- **THEN** grid dots show and the outline sits on the nearest grid point

### Requirement: Align tools
With two or more selected cards all in one free zone, the selection bar SHALL offer Align, opening a panel with Top, Middle, Bottom, Left, Center, Right, Space across and Space down. Each SHALL move the selected cards relative to themselves: Top, Bottom, Left and Right to the outermost card; Middle and Center to the midpoint of their spread; Space across and Space down keep the two end cards and make the gaps between the rest equal. Each use SHALL be one action with one log entry.

#### Scenario: Align top
- **WHEN** Dave selects three cards in Pyramid at different heights and chooses Align, then Top
- **THEN** all three share the highest card's top, keep their left positions, and the log says Dave aligned 3 cards in Pyramid

#### Scenario: Space across
- **WHEN** Dave selects four cards spread unevenly side to side and chooses Space across
- **THEN** the leftmost and rightmost stay put and the middle two move so the four are evenly spaced

#### Scenario: Not offered across zones
- **WHEN** the selection holds cards from a free zone and a spread
- **THEN** the selection bar offers no Align
